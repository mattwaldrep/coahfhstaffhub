import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/require-auth";
import { assertMeetingRole } from "./pco-forms.server";
import { fetchAttestations, recordIntakes } from "./cash-attestation.server";
import { RECEIPT_BUCKET, matchDeposits, type CashDeposit, type CashIntake } from "./cash-giving";

const INTAKE_COLS = "id, sunday_date, amount_cents, submitted_by, submitted_at, attestation_id, amount_edited, notes";
const DEPOSIT_COLS = "id, deposit_date, amount_cents, receipt_path, notes, submitter_name, created_at";
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const centsSchema = z.number().int().min(1).max(100_000_000);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function loadLog(supabase: any): Promise<{ intakes: CashIntake[]; deposits: CashDeposit[] }> {
  const [i, d] = await Promise.all([
    supabase.from("cash_giving_intakes").select(INTAKE_COLS).order("sunday_date", { ascending: false }).limit(1000),
    supabase.from("cash_deposits").select(DEPOSIT_COLS).order("deposit_date", { ascending: false }).limit(1000),
  ]);
  if (i.error) throw new Error(i.error.message);
  if (d.error) throw new Error(d.error.message);
  return { intakes: (i.data ?? []) as CashIntake[], deposits: (d.data ?? []) as CashDeposit[] };
}

export const getCashGivingLog = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ sync: z.boolean().optional() }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    await assertMeetingRole(context.supabase, context.userId);
    let syncError: string | null = null;
    if (data.sync) {
      const since = new Date(Date.now() - 180 * 86_400_000).toISOString();
      const { submissions, error } = await fetchAttestations(since);
      if (error) syncError = error;
      else await recordIntakes(context.supabase, submissions);
    }
    const log = await loadLog(context.supabase);
    return { ...log, syncError };
  });

export const submitCashDeposit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        depositDate: dateSchema,
        amountCents: centsSchema,
        receiptPath: z.string().min(3).max(300).regex(/^[\w\-./]+$/).refine((p) => !p.includes("..")),
        notes: z.string().max(2000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertMeetingRole(context.supabase, context.userId);
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("full_name")
      .eq("id", context.userId)
      .maybeSingle();
    const { data: row, error } = await context.supabase
      .from("cash_deposits")
      .insert({
        deposit_date: data.depositDate,
        amount_cents: data.amountCents,
        receipt_path: data.receiptPath,
        notes: data.notes?.trim() || null,
        submitted_by: context.userId,
        submitter_name: profile?.full_name ?? null,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    const { intakes, deposits } = await loadLog(context.supabase);
    const intakeIds = matchDeposits(intakes, deposits).get(row.id) ?? [];
    const matchedSundays = intakeIds
      .map((id) => intakes.find((i) => i.id === id)?.sunday_date)
      .filter((d): d is string => d != null);
    return { id: row.id as string, matchedSundays };
  });

export const deleteCashDeposit = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertMeetingRole(context.supabase, context.userId);
    const { data: row } = await context.supabase
      .from("cash_deposits")
      .select("receipt_path")
      .eq("id", data.id)
      .maybeSingle();
    const { error } = await context.supabase.from("cash_deposits").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    if (row?.receipt_path) await context.supabase.storage.from(RECEIPT_BUCKET).remove([row.receipt_path]);
    return { ok: true };
  });

export const saveCashIntake = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: z.string().uuid().optional(),
        sundayDate: dateSchema,
        amountCents: z.number().int().min(0).max(100_000_000),
        notes: z.string().max(2000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertMeetingRole(context.supabase, context.userId);
    const notes = data.notes?.trim() || null;
    if (data.id) {
      const { error } = await context.supabase
        .from("cash_giving_intakes")
        .update({ amount_cents: data.amountCents, amount_edited: true, notes })
        .eq("id", data.id);
      if (error) throw new Error(error.message);
      return { ok: true };
    }
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("full_name")
      .eq("id", context.userId)
      .maybeSingle();
    const { error } = await context.supabase.from("cash_giving_intakes").insert({
      sunday_date: data.sundayDate,
      amount_cents: data.amountCents,
      amount_edited: true,
      notes,
      created_by: context.userId,
      submitted_by: profile?.full_name ?? null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Only entries added by hand can be removed; attested ones come back from Sunday Ops. */
export const deleteCashIntake = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertMeetingRole(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("cash_giving_intakes")
      .delete()
      .eq("id", data.id)
      .is("attestation_id", null);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
