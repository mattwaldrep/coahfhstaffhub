import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { AlertCircle, FileText, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { DepositReceiptDialog } from "@/components/cash-giving/DepositReceiptDialog";
import { deleteCashDeposit, deleteCashIntake, getCashGivingLog, saveCashIntake } from "@/lib/cash-giving.functions";
import {
  RECEIPT_BUCKET,
  buildLedger,
  formatCents,
  parseMoneyToCents,
  summarizeLedger,
  sundayOnOrBefore,
  type CashDeposit,
  type CashIntake,
  type LedgerStatus,
  outstandingIntakes,
} from "@/lib/cash-giving";

export const Route = createFileRoute("/cash-giving")({
  head: () => ({
    meta: [
      { title: "Cash Giving & Deposits · COAH Staff Hub" },
      { name: "description", content: "Weekly cash giving counts and the bank deposits that match them." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CashGivingPage,
});

const day = (d: string) => format(new Date(`${d}T12:00:00`), "EEE MMM d, yyyy");

const STATUS: Record<LedgerStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  deposited: { label: "Deposited", variant: "default" },
  awaiting: { label: "Awaiting deposit", variant: "destructive" },
  needs_total: { label: "Needs cash total", variant: "destructive" },
  unmatched_deposit: { label: "No matching cash giving", variant: "destructive" },
};

function CashGivingPage() {
  return (
    <AppShell>
      <Body />
    </AppShell>
  );
}

function Body() {
  const { hasRole, loading } = useAuth();
  const allowed = hasRole("core") || hasRole("meeting");
  const qc = useQueryClient();
  const fetchLog = useServerFn(getCashGivingLog);
  const removeDeposit = useServerFn(deleteCashDeposit);
  const removeIntake = useServerFn(deleteCashIntake);
  const [depositOpen, setDepositOpen] = useState(false);
  const [editing, setEditing] = useState<CashIntake | "new" | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["cash-giving-log", "page"],
    queryFn: () => fetchLog({ data: { sync: true } }),
    enabled: allowed,
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["cash-giving-log"] });

  const delDeposit = useMutation({
    mutationFn: (id: string) => removeDeposit({ data: { id } }),
    onSuccess: () => {
      toast.success("Deposit removed");
      refresh();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't remove the deposit."),
  });
  const delIntake = useMutation({
    mutationFn: (id: string) => removeIntake({ data: { id } }),
    onSuccess: () => {
      toast.success("Cash count removed");
      refresh();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't remove the cash count."),
  });

  async function openReceipt(d: CashDeposit) {
    const { data: signed, error: err } = await supabase.storage.from(RECEIPT_BUCKET).createSignedUrl(d.receipt_path, 120);
    if (err || !signed) return toast.error("The receipt couldn't be opened.");
    window.open(signed.signedUrl, "_blank", "noopener");
  }

  if (loading) return null;
  if (!allowed) {
    return <div className="p-6 text-sm text-muted-foreground">The cash giving log is available to core and meeting staff.</div>;
  }

  const rows = data ? buildLedger(data.intakes, data.deposits) : [];
  const year = String(new Date().getFullYear());
  const sum = summarizeLedger(rows, year);

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:flex sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">Cash Giving &amp; Deposits</h1>
          <p className="text-sm text-muted-foreground">
            Each Sunday's counted cash from Sunday Ops, and the bank deposit whose total matches it. One deposit can cover several Sundays when its total equals their sum.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : null}
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={() => setEditing("new")}>
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Add cash count
          </Button>
          <Button size="sm" onClick={() => setDepositOpen(true)}>
            Submit deposit receipt
          </Button>
        </div>
      </div>

      {data?.syncError ? (
        <div className="text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {data.syncError} Showing what is already in the log.
        </div>
      ) : null}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label={`Cash counted ${year}`} value={formatCents(sum.counted)} />
        <Stat label={`Deposited ${year}`} value={formatCents(sum.deposited)} />
        <Stat
          label="Awaiting deposit"
          value={String(sum.awaiting)}
          hint={sum.awaiting ? formatCents(sum.awaitingCents) : "All Sundays deposited"}
          alert={sum.awaiting > 0}
        />
        <Stat label="Unmatched deposits" value={String(sum.unmatched)} alert={sum.unmatched > 0} />
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading the log…
        </div>
      ) : isError ? (
        <div className="text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error instanceof Error ? error.message : "The log couldn't be loaded."}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Nothing in the log yet. Cash counts appear here once the attestation is submitted in Sunday Ops.
        </div>
      ) : (
        <div className="rounded-md border border-border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sunday</TableHead>
                <TableHead className="text-right">Cash counted</TableHead>
                <TableHead>Counted by</TableHead>
                <TableHead>Deposit</TableHead>
                <TableHead className="text-right">Deposit total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.key}>
                  <TableCell className="whitespace-nowrap">{r.intake ? day(r.intake.sunday_date) : "—"}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {r.intake?.amount_cents != null ? formatCents(r.intake.amount_cents) : "—"}
                    {r.intake?.amount_edited ? <span className="block text-[10px] text-muted-foreground">entered in Hub</span> : null}
                  </TableCell>
                  <TableCell>
                    {r.intake?.submitted_by ?? "—"}
                    {r.intake?.notes ? <span className="block text-xs text-muted-foreground">{r.intake.notes}</span> : null}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {r.deposit ? (
                      <>
                        {day(r.deposit.deposit_date)}
                        <span className="block text-xs text-muted-foreground">
                          {r.deposit.submitter_name ?? "Staff"}
                          {r.deposit.notes ? ` · ${r.deposit.notes}` : ""}
                        </span>
                      </>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {r.deposit ? formatCents(r.deposit.amount_cents) : "—"}
                    {r.covers > 1 ? (
                      <span className="block text-[10px] text-muted-foreground whitespace-nowrap">covers {r.covers} Sundays</span>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS[r.status].variant} className="whitespace-nowrap">
                      {STATUS[r.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {r.deposit ? (
                        <Button variant="ghost" size="icon" aria-label="View receipt" title="View receipt" onClick={() => openReceipt(r.deposit!)}>
                          <FileText className="w-4 h-4" />
                        </Button>
                      ) : null}
                      {r.intake ? (
                        <Button variant="ghost" size="icon" aria-label="Edit cash total" title="Edit cash total" onClick={() => setEditing(r.intake)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                      ) : null}
                      {r.deposit ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Remove deposit"
                          title="Remove deposit"
                          onClick={() => {
                            const msg =
                              r.covers > 1
                                ? `Remove this deposit and its receipt? It covers ${r.covers} Sundays, which will all go back to awaiting deposit.`
                                : "Remove this deposit and its receipt?";
                            if (confirm(msg)) delDeposit.mutate(r.deposit!.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      ) : r.intake && !r.intake.attestation_id ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Remove cash count"
                          title="Remove cash count"
                          onClick={() => {
                            if (confirm("Remove this cash count?")) delIntake.mutate(r.intake!.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <DepositReceiptDialog open={depositOpen} onOpenChange={setDepositOpen} outstanding={outstandingIntakes(rows)} />
      <IntakeDialog editing={editing} onClose={() => setEditing(null)} onSaved={refresh} />
    </div>
  );
}

function Stat({ label, value, hint, alert }: { label: string; value: string; hint?: string; alert?: boolean }) {
  return (
    <div className="rounded-md border border-border bg-card p-3">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={alert ? "text-xl font-semibold text-destructive" : "text-xl font-semibold"}>{value}</div>
      {hint ? <div className="text-xs text-muted-foreground">{hint}</div> : null}
    </div>
  );
}

function IntakeDialog({
  editing,
  onClose,
  onSaved,
}: {
  editing: CashIntake | "new" | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  return (
    <Dialog open={editing !== null} onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="max-w-md">
        {editing !== null ? (
          <IntakeForm key={editing === "new" ? "new" : editing.id} editing={editing} onClose={onClose} onSaved={onSaved} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function IntakeForm({ editing, onClose, onSaved }: { editing: CashIntake | "new"; onClose: () => void; onSaved: () => void }) {
  const existing = editing === "new" ? null : editing;
  const save = useServerFn(saveCashIntake);
  const [sunday, setSunday] = useState(existing?.sunday_date ?? sundayOnOrBefore(format(new Date(), "yyyy-MM-dd")));
  const [amount, setAmount] = useState(existing?.amount_cents != null ? (existing.amount_cents / 100).toFixed(2) : "");
  const [notes, setNotes] = useState(existing?.notes ?? "");

  const mutation = useMutation({
    mutationFn: async () => {
      const cents = parseMoneyToCents(amount);
      if (cents == null) throw new Error("Enter the cash total, like 412.50.");
      if (!existing && sundayOnOrBefore(sunday) !== sunday) throw new Error("Pick a Sunday.");
      return save({ data: { ...(existing ? { id: existing.id } : {}), sundayDate: sunday, amountCents: cents, notes } });
    },
    onSuccess: () => {
      toast.success("Cash count saved");
      onSaved();
      onClose();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Couldn't save the cash count."),
  });

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <DialogHeader>
        <DialogTitle>{existing ? "Edit cash total" : "Add cash count"}</DialogTitle>
        <DialogDescription>
          {existing
            ? `Cash giving for ${day(existing.sunday_date)}. Deposits are re-matched against the new total.`
            : "For a Sunday whose attestation didn't come through from Sunday Ops."}
        </DialogDescription>
      </DialogHeader>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="intake-sunday">Sunday</Label>
          <Input id="intake-sunday" type="date" value={sunday} onChange={(e) => setSunday(e.target.value)} disabled={!!existing} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="intake-amount">Cash counted</Label>
          <Input id="intake-amount" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="intake-notes">Notes (optional)</Label>
        <Textarea id="intake-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
      </div>
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : null}
          Save
        </Button>
      </DialogFooter>
    </form>
  );
}
