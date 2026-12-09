import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { getCashGivingLog } from "@/lib/cash-giving.functions";
import { buildLedger, formatCents, meetingSundays, outstandingIntakes, type LedgerRow } from "@/lib/cash-giving";
import { DepositReceiptDialog } from "./DepositReceiptDialog";

const day = (d: string) => format(new Date(`${d}T12:00:00`), "EEE MMM d");

function total(rows: LedgerRow[]): number | null {
  const amounts = rows.map((r) => r.intake?.amount_cents).filter((a): a is number => a != null);
  return amounts.length ? amounts.reduce((s, a) => s + a, 0) : null;
}

/** This week's counted cash, and last week's deposit status with the receipt button. */
export function CashDepositSummary({ meetingDate }: { meetingDate: string }) {
  const [open, setOpen] = useState(false);
  const fetchLog = useServerFn(getCashGivingLog);
  const { data, isLoading } = useQuery({
    queryKey: ["cash-giving-log", "meeting"],
    queryFn: () => fetchLog({ data: {} }),
  });
  const { thisSunday, previousSunday } = meetingSundays(meetingDate);
  const ledger = data ? buildLedger(data.intakes, data.deposits) : [];
  const thisWeek = ledger.filter((r) => r.intake?.sunday_date === thisSunday);
  const lastWeek = ledger.filter((r) => r.intake?.sunday_date === previousSunday);
  const thisTotal = total(thisWeek);
  const lastTotal = total(lastWeek);
  const lastDeposited = lastWeek.length > 0 && lastWeek.every((r) => r.status === "deposited");
  const lastDeposit = lastWeek.find((r) => r.deposit)?.deposit;
  const outstanding = outstandingIntakes(ledger).filter((i) => i.sunday_date <= previousSunday);
  const outstandingTotal = outstanding.reduce((s, i) => s + (i.amount_cents ?? 0), 0);

  return (
    <div className="rounded-md border border-border bg-muted/40 p-3 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">This week · {day(thisSunday)}</div>
          <div className="text-lg font-semibold">
            {thisTotal != null ? formatCents(thisTotal) : <span className="text-sm font-normal text-muted-foreground">{isLoading ? "Loading…" : "No total logged yet"}</span>}
          </div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Last week · {day(previousSunday)}</div>
          <div className="text-lg font-semibold">
            {lastTotal != null ? formatCents(lastTotal) : <span className="text-sm font-normal text-muted-foreground">{isLoading ? "Loading…" : "No total logged"}</span>}
          </div>
          {lastWeek.length > 0 ? (
            <div className={lastDeposited ? "text-xs text-primary" : "text-xs text-destructive"}>
              {lastDeposited
                ? `Deposited${lastDeposit ? ` ${day(lastDeposit.deposit_date)}` : ""}`
                : "Deposit receipt not yet submitted"}
            </div>
          ) : null}
        </div>
      </div>
      {outstanding.length > 1 ? (
        <div className="text-xs text-destructive">
          {outstanding.length} Sundays awaiting deposit ({outstanding.map((i) => day(i.sunday_date)).join(", ")}):{" "}
          {formatCents(outstandingTotal)} in all. One receipt for that total covers them all.
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => setOpen(true)}>
          Submit deposit receipt
        </Button>
        <Button asChild size="sm" variant="ghost">
          <Link to="/cash-giving">View cash giving log</Link>
        </Button>
      </div>
      <DepositReceiptDialog
        open={open}
        onOpenChange={setOpen}
        expected={lastDeposited ? null : { sundayDate: previousSunday, amountCents: lastTotal }}
        outstanding={outstanding}
      />
    </div>
  );
}
