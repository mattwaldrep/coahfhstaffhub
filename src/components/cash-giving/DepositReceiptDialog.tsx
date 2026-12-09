import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { submitCashDeposit } from "@/lib/cash-giving.functions";
import { RECEIPT_BUCKET, findIntakesForTotal, formatCents, parseMoneyToCents, type CashIntake } from "@/lib/cash-giving";

export type ExpectedIntake = { sundayDate: string; amountCents: number | null };

const day = (d: string) => format(new Date(`${d}T12:00:00`), "EEE MMM d");

function listDays(dates: string[]): string {
  const names = dates.map(day);
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function DepositReceiptDialog({
  open,
  onOpenChange,
  expected,
  outstanding = [],
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The Sunday this deposit is expected to cover, when opened from the meeting. */
  expected?: ExpectedIntake | null;
  /** Sundays still awaiting a deposit, oldest first; one deposit may cover several of them. */
  outstanding?: CashIntake[];
}) {
  const qc = useQueryClient();
  const submit = useServerFn(submitCashDeposit);
  const [depositDate, setDepositDate] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (!open) return;
    setDepositDate(format(new Date(), "yyyy-MM-dd"));
    setAmount("");
    setNotes("");
    setFile(null);
  }, [open]);

  const cents = parseMoneyToCents(amount);
  const eligible = outstanding.filter((i) => !depositDate || i.sunday_date <= depositDate);
  const covered = cents != null ? findIntakesForTotal(eligible, cents) : null;
  const outstandingTotal = outstanding.reduce((s, i) => s + (i.amount_cents ?? 0), 0);
  const noMatch = cents != null && cents > 0 && !covered && (outstanding.length > 0 || expected?.amountCents != null);

  const save = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error("Add a photo or PDF of the deposit receipt.");
      if (cents == null || cents <= 0) throw new Error("Enter the deposit total, like 412.50.");
      if (!depositDate) throw new Error("Pick the deposit date.");
      const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `${depositDate.slice(0, 4)}/${depositDate}-${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(RECEIPT_BUCKET).upload(path, file);
      if (upErr) throw new Error(`The receipt couldn't be uploaded: ${upErr.message}`);
      try {
        return await submit({ data: { depositDate, amountCents: cents, receiptPath: path, notes } });
      } catch (e) {
        await supabase.storage.from(RECEIPT_BUCKET).remove([path]);
        throw e;
      }
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["cash-giving-log"] });
      if (res.matchedSundays.length) toast.success(`Deposit matched to the ${listDays(res.matchedSundays)} cash giving.`);
      else toast.warning("Deposit saved, but its total doesn't match any cash giving in the log.");
      onOpenChange(false);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "The deposit couldn't be saved."),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Submit deposit receipt</DialogTitle>
          <DialogDescription>
            {expected
              ? expected.amountCents != null
                ? `Cash giving counted on ${day(expected.sundayDate)}: ${formatCents(expected.amountCents)}.`
                : `No cash total is logged for ${day(expected.sundayDate)} yet.`
              : "The deposit is matched to a Sunday's cash giving by its total."}
            {outstanding.length > 1
              ? ` ${outstanding.length} Sundays are awaiting deposit, ${formatCents(outstandingTotal)} in all. One deposit can cover several Sundays when its total equals their sum.`
              : ""}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="deposit-date">Deposit date</Label>
              <Input id="deposit-date" type="date" value={depositDate} onChange={(e) => setDepositDate(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="deposit-amount">Deposit total</Label>
              <Input
                id="deposit-amount"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
          </div>
          {covered ? (
            <p className="text-sm text-primary">
              Matches the cash giving for {listDays(covered.map((i) => i.sunday_date))}.
            </p>
          ) : noMatch ? (
            <p className="text-sm text-destructive">
              This doesn't match any Sunday awaiting deposit, or any group of them added together. You can still save
              it; it will show as unmatched in the log.
            </p>
          ) : null}
          <div className="space-y-1.5">
            <Label htmlFor="deposit-receipt">Receipt photo or PDF</Label>
            <Input
              id="deposit-receipt"
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="deposit-notes">Notes (optional)</Label>
            <Textarea id="deposit-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : null}
              Save deposit
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
