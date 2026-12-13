import { describe, it, expect } from "vitest";
import {
  buildLedger,
  chicagoDate,
  findCashAmountCents,
  matchDeposits,
  meetingSundays,
  parseMoneyToCents,
  sundayOnOrBefore,
  summarizeLedger,
  type CashDeposit,
  type CashIntake,
} from "./cash-giving";

const intake = (id: string, sunday_date: string, amount_cents: number | null): CashIntake => ({
  id, sunday_date, amount_cents, submitted_by: null, submitted_at: null, attestation_id: null, amount_edited: false, notes: null,
});
const deposit = (id: string, deposit_date: string, amount_cents: number): CashDeposit => ({
  id, deposit_date, amount_cents, receipt_path: "x", notes: null, submitter_name: null, created_at: `${deposit_date}T15:00:00Z`,
});

describe("reading the counted total", () => {
  it("reads the Cash counted answer from the Sunday Ops form", () => {
    expect(
      findCashAmountCents([
        { kind: "field", label: "Name", value: "Ann" },
        { kind: "field", label: "Name of second member", value: "Bo" },
        { kind: "field", label: "Cash counted", value: "412.5" },
      ]),
    ).toBe(41250);
  });
  it("leaves the total blank rather than guessing from a non-amount", () => {
    expect(findCashAmountCents([{ kind: "field", label: "Cash counted", value: "about 400" }])).toBeNull();
  });
  it("parses money with symbols and commas", () => {
    expect(parseMoneyToCents("$1,234.50")).toBe(123450);
    expect(parseMoneyToCents("12.345")).toBeNull();
  });
});

describe("which Sunday a count belongs to", () => {
  it("files a late Sunday-night submission under that Sunday in Central time", () => {
    expect(sundayOnOrBefore(chicagoDate("2026-12-07T03:18:07Z"))).toBe("2026-12-06");
  });
  it("at a Wednesday meeting, views the past Sunday and deposits the one before", () => {
    expect(meetingSundays("2026-12-09")).toEqual({ thisSunday: "2026-12-06", previousSunday: "2026-11-29" });
  });
});

describe("matching deposits to cash intake by total", () => {
  it("matches a deposit to the intake with the identical total", () => {
    const m = matchDeposits([intake("a", "2026-11-29", 41250), intake("b", "2026-12-06", 30000)], [deposit("d", "2026-12-09", 41250)]);
    expect(m.get("d")).toEqual(["a"]);
  });
  it("does not match when the totals differ, even by a cent", () => {
    const rows = buildLedger([intake("a", "2026-11-29", 41250)], [deposit("d", "2026-12-02", 41249)]);
    expect(rows.map((r) => r.status).sort()).toEqual(["awaiting", "unmatched_deposit"]);
  });
  it("uses each intake once and settles the oldest Sunday first", () => {
    const m = matchDeposits(
      [intake("a", "2026-11-22", 20000), intake("b", "2026-11-29", 20000)],
      [deposit("d1", "2026-12-02", 20000), deposit("d2", "2026-12-03", 20000), deposit("d3", "2026-12-04", 20000)],
    );
    expect([m.get("d1"), m.get("d2"), m.get("d3")]).toEqual([["a"], ["b"], undefined]);
  });
  it("never matches a deposit to a Sunday after the deposit", () => {
    expect(matchDeposits([intake("a", "2026-12-06", 20000)], [deposit("d", "2026-12-02", 20000)]).size).toBe(0);
  });
  it("matches one deposit to three weeks of cash giving banked together", () => {
    const intakes = [intake("a", "2026-11-15", 38200), intake("b", "2026-11-22", 41250), intake("c", "2026-11-29", 20575)];
    const deposits = [deposit("d", "2026-12-02", 100025)];
    expect(matchDeposits(intakes, deposits).get("d")).toEqual(["a", "b", "c"]);
    const rows = buildLedger(intakes, deposits);
    expect(rows.map((r) => r.status)).toEqual(["deposited", "deposited", "deposited"]);
    expect(rows.every((r) => r.covers === 3)).toBe(true);
    expect(summarizeLedger(rows, "2026")).toMatchObject({ deposited: 100025, awaiting: 0, unmatched: 0 });
  });
  it("leaves a combined deposit unmatched when it is a cent off the weeks' sum", () => {
    const rows = buildLedger(
      [intake("a", "2026-11-22", 41250), intake("b", "2026-11-29", 20575)],
      [deposit("d", "2026-12-02", 61824)],
    );
    expect(rows.map((r) => r.status).sort()).toEqual(["awaiting", "awaiting", "unmatched_deposit"]);
  });
  it("keeps a Sunday for its own deposit rather than a combined one", () => {
    const m = matchDeposits(
      [intake("a", "2026-11-15", 10000), intake("b", "2026-11-22", 20000), intake("c", "2026-11-29", 30000)],
      [deposit("multi", "2026-12-01", 40000), deposit("single", "2026-12-02", 20000)],
    );
    expect(m.get("single")).toEqual(["b"]);
    expect(m.get("multi")).toEqual(["a", "c"]);
  });
  it("does not include a Sunday after the deposit in a combined match", () => {
    const m = matchDeposits(
      [intake("a", "2026-11-22", 10000), intake("b", "2026-12-06", 20000)],
      [deposit("d", "2026-12-02", 30000)],
    );
    expect(m.size).toBe(0);
  });
  it("keeps an older combined match when a later deposit repeats one Sunday's amount", () => {
    const earlierIntakes = [intake("a", "2026-12-01", 10000), intake("b", "2026-12-08", 20000)];
    const earlierDeposit = deposit("multi", "2026-12-10", 30000);
    expect(matchDeposits(earlierIntakes, [earlierDeposit]).get("multi")).toEqual(["a", "b"]);

    const intakes = [...earlierIntakes, intake("c", "2026-12-15", 10000)];
    const deposits = [earlierDeposit, deposit("single", "2026-12-20", 10000)];
    // The result must not depend on the order returned by a query.
    const matches = matchDeposits([...intakes].reverse(), [...deposits].reverse());
    expect(matches.get("multi")).toEqual(["a", "b"]);
    expect(matches.get("single")).toEqual(["c"]);
    const rows = buildLedger(intakes, deposits);
    expect(rows.map((r) => [r.intake?.id, r.deposit?.id, r.status, r.covers])).toEqual([
      ["c", "single", "deposited", 1],
      ["b", "multi", "deposited", 2],
      ["a", "multi", "deposited", 2],
    ]);
    expect(summarizeLedger(rows, "2026")).toMatchObject({ counted: 40000, deposited: 40000, awaiting: 0, unmatched: 0 });
  });
  it("does not let a later unmatched receipt take a Sunday covered by an older combined receipt", () => {
    const intakes = [intake("a", "2026-12-01", 10000), intake("b", "2026-12-08", 20000)];
    const deposits = [deposit("multi", "2026-12-10", 30000), deposit("extra", "2026-12-20", 10000)];
    const matches = matchDeposits(intakes, deposits);
    expect(matches.get("multi")).toEqual(["a", "b"]);
    expect(matches.has("extra")).toBe(false);
    expect(summarizeLedger(buildLedger(intakes, deposits), "2026")).toMatchObject({ deposited: 30000, awaiting: 0, unmatched: 1 });
  });
  it("flags an intake with no total instead of matching it", () => {
    const rows = buildLedger([intake("a", "2026-11-29", null)], []);
    expect(rows[0]?.status).toBe("needs_total");
  });
});
