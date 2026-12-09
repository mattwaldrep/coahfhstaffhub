/**
 * Pure rules for the Cash Giving & Deposits log: reading the counted total
 * from the Sunday Ops attestation, and pairing bank deposits with Sunday
 * cash intakes by their total.
 */
import type { AttestationEntry } from "./cash-attestation";

export const RECEIPT_BUCKET = "cash-deposit-receipts";

export type CashIntake = {
  id: string;
  sunday_date: string;
  amount_cents: number | null;
  submitted_by: string | null;
  submitted_at: string | null;
  attestation_id: string | null;
  amount_edited: boolean;
  notes: string | null;
};

export type CashDeposit = {
  id: string;
  deposit_date: string;
  amount_cents: number;
  receipt_path: string;
  notes: string | null;
  submitter_name: string | null;
  created_at: string;
};

export type LedgerStatus = "deposited" | "awaiting" | "needs_total" | "unmatched_deposit";

export type LedgerRow = {
  key: string;
  date: string;
  intake: CashIntake | null;
  deposit: CashDeposit | null;
  status: LedgerStatus;
  /** How many Sundays this line's deposit pays for; 0 when the line has no matched deposit. */
  covers: number;
};

/** "$1,234.50" or "412.5" to cents; null when it is not a plain money amount. */
export function parseMoneyToCents(raw: string | number | null | undefined): number | null {
  if (raw == null) return null;
  const s = String(raw).replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(Number(s) * 100);
}

export function formatCents(cents: number): string {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

/** The counted cash total on an attestation, preferring the "Cash counted" answer. */
export function findCashAmountCents(entries: AttestationEntry[]): number | null {
  const fields = entries.filter((e): e is Extract<AttestationEntry, { kind: "field" }> => e.kind === "field");
  for (const pattern of [/cash counted/i, /total/i, /amount|cash/i]) {
    for (const f of fields) {
      if (!pattern.test(f.label)) continue;
      const cents = parseMoneyToCents(f.value);
      if (cents != null) return cents;
    }
  }
  return null;
}

/** Calendar date in Central time for a timestamp. */
export function chicagoDate(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export function addDaysIso(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The Sunday a date belongs to: itself when it is a Sunday, otherwise the one before. */
export function sundayOnOrBefore(date: string): string {
  const dow = new Date(`${date}T12:00:00Z`).getUTCDay();
  return addDaysIso(date, -dow);
}

/**
 * At a meeting, staff view the Sunday just past and log the deposit for the
 * Sunday before it.
 */
export function meetingSundays(meetingDate: string): { thisSunday: string; previousSunday: string } {
  const thisSunday = sundayOnOrBefore(meetingDate);
  return { thisSunday, previousSunday: addDaysIso(thisSunday, -7) };
}

/** Most Sundays one deposit is searched against, so the search stays quick. */
const MAX_COMBINATION_CANDIDATES = 20;

/**
 * The outstanding Sundays a deposit total pays for. `open` is oldest first.
 * A single Sunday with the identical total wins; otherwise a run of
 * back-to-back outstanding Sundays that adds up to the total; otherwise any
 * group of outstanding Sundays that adds up to it, oldest first. Null when
 * nothing adds up to the total exactly.
 */
export function findIntakesForTotal(open: CashIntake[], totalCents: number): CashIntake[] | null {
  if (totalCents <= 0) return null;
  const single = open.find((i) => i.amount_cents === totalCents);
  if (single) return [single];
  const pool = open.filter((i) => (i.amount_cents ?? 0) > 0 && (i.amount_cents ?? 0) < totalCents);
  for (let start = 0; start < pool.length; start++) {
    let sum = 0;
    for (let end = start; end < pool.length; end++) {
      sum += pool[end]?.amount_cents ?? 0;
      if (sum === totalCents) return pool.slice(start, end + 1);
      if (sum > totalCents) break;
    }
  }
  const recent = pool.slice(-MAX_COMBINATION_CANDIDATES);
  const picked: CashIntake[] = [];
  const search = (from: number, remaining: number): boolean => {
    if (remaining === 0) return true;
    for (let i = from; i < recent.length; i++) {
      const item = recent[i];
      const amount = item?.amount_cents ?? 0;
      if (!item || amount > remaining) continue;
      picked.push(item);
      if (search(i + 1, remaining - amount)) return true;
      picked.pop();
    }
    return false;
  };
  return search(0, totalCents) ? [...picked] : null;
}

/**
 * A deposit matches cash intake only when the totals are identical: either
 * one Sunday's total, or several outstanding Sundays whose totals add up to
 * the deposit (cash held and banked together). Each intake is used once, a
 * deposit never matches a Sunday that came after it, and single-Sunday
 * matches are settled before combined ones so a combined deposit cannot take
 * a Sunday that has its own deposit.
 * Returns deposit id -> intake ids, oldest Sunday first.
 */
export function matchDeposits(intakes: CashIntake[], deposits: CashDeposit[]): Map<string, string[]> {
  const open = [...intakes]
    .filter((i) => i.amount_cents != null)
    .sort((a, b) => a.sunday_date.localeCompare(b.sunday_date) || a.id.localeCompare(b.id));
  const queue = [...deposits].sort(
    (a, b) => a.deposit_date.localeCompare(b.deposit_date) || a.created_at.localeCompare(b.created_at),
  );
  const used = new Set<string>();
  const out = new Map<string, string[]>();
  for (const d of queue) {
    const hit = open.find(
      (i) => !used.has(i.id) && i.amount_cents === d.amount_cents && i.sunday_date <= d.deposit_date,
    );
    if (!hit) continue;
    used.add(hit.id);
    out.set(d.id, [hit.id]);
  }
  for (const d of queue) {
    if (out.has(d.id)) continue;
    const available = open.filter((i) => !used.has(i.id) && i.sunday_date <= d.deposit_date);
    const hits = findIntakesForTotal(available, d.amount_cents);
    if (!hits) continue;
    for (const h of hits) used.add(h.id);
    out.set(d.id, hits.map((h) => h.id));
  }
  return out;
}

/**
 * One line per Sunday intake, plus a line for each deposit that matched
 * nothing; newest first. A deposit covering several Sundays appears on each
 * of their lines, with `covers` giving how many.
 */
export function buildLedger(intakes: CashIntake[], deposits: CashDeposit[]): LedgerRow[] {
  const matches = matchDeposits(intakes, deposits);
  const depositByIntake = new Map<string, CashDeposit>();
  for (const d of deposits) {
    for (const intakeId of matches.get(d.id) ?? []) depositByIntake.set(intakeId, d);
  }
  const rows: LedgerRow[] = intakes.map((intake) => {
    const deposit = depositByIntake.get(intake.id) ?? null;
    const status: LedgerStatus = deposit ? "deposited" : intake.amount_cents == null ? "needs_total" : "awaiting";
    const covers = deposit ? (matches.get(deposit.id)?.length ?? 1) : 0;
    return { key: `i-${intake.id}`, date: intake.sunday_date, intake, deposit, status, covers };
  });
  for (const d of deposits) {
    if (matches.has(d.id)) continue;
    rows.push({ key: `d-${d.id}`, date: d.deposit_date, intake: null, deposit: d, status: "unmatched_deposit", covers: 0 });
  }
  return rows.sort((a, b) => b.date.localeCompare(a.date) || a.key.localeCompare(b.key));
}

/** Sundays with a counted total and no deposit yet, oldest first. */
export function outstandingIntakes(rows: LedgerRow[]): CashIntake[] {
  return rows
    .filter((r) => r.status === "awaiting")
    .map((r) => r.intake)
    .filter((i): i is CashIntake => i != null)
    .sort((a, b) => a.sunday_date.localeCompare(b.sunday_date) || a.id.localeCompare(b.id));
}

export function summarizeLedger(rows: LedgerRow[], year: string) {
  let counted = 0;
  let deposited = 0;
  let awaiting = 0;
  let awaitingCents = 0;
  let unmatched = 0;
  for (const r of rows) {
    if (r.status === "unmatched_deposit") {
      unmatched += 1;
      continue;
    }
    if (r.status === "awaiting" || r.status === "needs_total") {
      awaiting += 1;
      awaitingCents += r.intake?.amount_cents ?? 0;
    }
    if (!r.date.startsWith(year)) continue;
    counted += r.intake?.amount_cents ?? 0;
    if (r.status === "deposited") deposited += r.intake?.amount_cents ?? 0;
  }
  return { counted, deposited, awaiting, awaitingCents, unmatched };
}
