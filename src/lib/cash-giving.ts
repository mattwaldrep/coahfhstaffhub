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

/**
 * A deposit matches a cash intake only when the totals are identical. Each
 * intake is used once; the oldest outstanding Sunday is settled first, and a
 * deposit never matches a Sunday that came after it.
 * Returns deposit id -> intake id.
 */
export function matchDeposits(intakes: CashIntake[], deposits: CashDeposit[]): Map<string, string> {
  const open = [...intakes]
    .filter((i) => i.amount_cents != null)
    .sort((a, b) => a.sunday_date.localeCompare(b.sunday_date) || a.id.localeCompare(b.id));
  const queue = [...deposits].sort(
    (a, b) => a.deposit_date.localeCompare(b.deposit_date) || a.created_at.localeCompare(b.created_at),
  );
  const used = new Set<string>();
  const out = new Map<string, string>();
  for (const d of queue) {
    const hit = open.find(
      (i) => !used.has(i.id) && i.amount_cents === d.amount_cents && i.sunday_date <= d.deposit_date,
    );
    if (!hit) continue;
    used.add(hit.id);
    out.set(d.id, hit.id);
  }
  return out;
}

/** One line per Sunday intake, plus a line for each deposit that matched nothing; newest first. */
export function buildLedger(intakes: CashIntake[], deposits: CashDeposit[]): LedgerRow[] {
  const matches = matchDeposits(intakes, deposits);
  const depositByIntake = new Map<string, CashDeposit>();
  for (const d of deposits) {
    const intakeId = matches.get(d.id);
    if (intakeId) depositByIntake.set(intakeId, d);
  }
  const rows: LedgerRow[] = intakes.map((intake) => {
    const deposit = depositByIntake.get(intake.id) ?? null;
    const status: LedgerStatus = deposit ? "deposited" : intake.amount_cents == null ? "needs_total" : "awaiting";
    return { key: `i-${intake.id}`, date: intake.sunday_date, intake, deposit, status };
  });
  for (const d of deposits) {
    if (matches.has(d.id)) continue;
    rows.push({ key: `d-${d.id}`, date: d.deposit_date, intake: null, deposit: d, status: "unmatched_deposit" });
  }
  return rows.sort((a, b) => b.date.localeCompare(a.date) || a.key.localeCompare(b.key));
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
    if (r.status === "deposited") deposited += r.deposit?.amount_cents ?? 0;
  }
  return { counted, deposited, awaiting, awaitingCents, unmatched };
}
