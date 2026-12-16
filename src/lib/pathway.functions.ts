import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/require-auth";
import { assertPathwayAccess, fallbackName, loadCareListNames, pathwayRedacted, redactEntry } from "./pathway.server";
import {
  ENTRY_KINDS,
  STAGE_KEYS,
  TRACK_KEYS,
  placement,
  todayChicago,
  type PathwayEntry,
  type PathwayPerson,
} from "./pathway";

const PERSON_COLS = "id, pco_person_id, full_name, congregation, stage, track:placement_track, stage_since";
const ENTRY_COLS =
  "id, person_id, kind, body, entry_date, from_stage, from_track, to_stage, to_track, author_id, author_name, created_at";
const idSchema = z.string().uuid();
const congregationSchema = z.string().trim().max(80);
const stageSchema = z.enum(STAGE_KEYS);
const trackSchema = z.enum(TRACK_KEYS).nullable().default(null);
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function authorName(supabase: any, userId: string): Promise<string | null> {
  const { data } = await supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle();
  return (data?.full_name as string | null | undefined) ?? null;
}

export const getPathwayBoard = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertPathwayAccess(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("pathway_people")
      .select(PERSON_COLS)
      .order("id")
      .limit(1000);
    if (error) throw new Error(error.message);
    const care = await loadCareListNames();
    const names = new Map(care.people.map((p) => [p.id, p.name]));
    const people = ((data ?? []) as PathwayPerson[])
      .map((p) => ({ ...p, full_name: (p.pco_person_id ? names.get(p.pco_person_id) : undefined) ?? fallbackName(p) }))
      .sort((x, y) => x.full_name.localeCompare(y.full_name));
    return { people, careList: care.people, listError: care.error, redacted: pathwayRedacted() };
  });

export const getPathwayEntries = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ personId: idSchema }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPathwayAccess(context.supabase, context.userId);
    const { data: rows, error } = await context.supabase
      .from("pathway_entries")
      .select(ENTRY_COLS)
      .eq("person_id", data.personId)
      .order("entry_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);
    const entries = (rows ?? []) as PathwayEntry[];
    return { entries: pathwayRedacted() ? entries.map(redactEntry) : entries, userId: context.userId };
  });

export const addPathwayPerson = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        pcoPersonId: z.string().regex(/^\d{1,20}$/),
        congregation: congregationSchema.optional(),
        stage: stageSchema,
        track: trackSchema,
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertPathwayAccess(context.supabase, context.userId);
    const care = await loadCareListNames();
    if (care.error) throw new Error(care.error);
    const match = care.people.find((p) => p.id === data.pcoPersonId);
    if (!match) throw new Error("That person isn't on the elder care list.");
    const place = placement(data.stage, data.track);
    const today = todayChicago();
    const { data: row, error } = await context.supabase
      .from("pathway_people")
      .insert({
        pco_person_id: match.id,
        // Kept only as a fallback if the person later leaves the care list.
        full_name: (match.name.trim() || "Unnamed").slice(0, 120),
        congregation: data.congregation || null,
        stage: place.stage,
        placement_track: place.track,
        track: place.track ?? "macro",
        stage_since: today,
        created_by: context.userId,
      })
      .select("id")
      .single();
    if (error) {
      throw new Error(error.code === "23505" ? "That person is already on the pathway." : error.message);
    }
    const { error: entryError } = await context.supabase.from("pathway_entries").insert({
      person_id: row.id,
      kind: "move",
      entry_date: today,
      to_stage: place.stage,
      to_track: place.track,
      author_id: context.userId,
      author_name: await authorName(context.supabase, context.userId),
    });
    if (entryError) throw new Error(entryError.message);
    return { id: row.id as string };
  });

export const updatePathwayPerson = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: idSchema, congregation: congregationSchema }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPathwayAccess(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("pathway_people")
      .update({ congregation: data.congregation || null })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const movePathwayPerson = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: idSchema, stage: stageSchema, track: trackSchema }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPathwayAccess(context.supabase, context.userId);
    const { data: cur, error: readError } = await context.supabase
      .from("pathway_people")
      .select("id, stage, track:placement_track")
      .eq("id", data.id)
      .maybeSingle();
    if (readError) throw new Error(readError.message);
    if (!cur) throw new Error("That person is no longer on the pathway.");
    const next = placement(data.stage, data.track);
    if (cur.stage === next.stage && cur.track === next.track) return { moved: false };
    const today = todayChicago();
    const { error } = await context.supabase
      .from("pathway_people")
      .update({ stage: next.stage, placement_track: next.track, track: next.track ?? "macro", ...(cur.stage !== next.stage ? { stage_since: today } : {}) })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    const { error: entryError } = await context.supabase.from("pathway_entries").insert({
      person_id: data.id,
      kind: "move",
      entry_date: today,
      from_stage: cur.stage,
      from_track: cur.track,
      to_stage: next.stage,
      to_track: next.track,
      author_id: context.userId,
      author_name: await authorName(context.supabase, context.userId),
    });
    // 23503: the person was removed while the move was saving; nothing left to record.
    if (entryError && entryError.code !== "23503") throw new Error(entryError.message);
    return { moved: true };
  });

export const addPathwayEntry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        personId: idSchema,
        kind: z.enum(ENTRY_KINDS),
        body: z.string().trim().min(1).max(5000),
        entryDate: dateSchema,
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertPathwayAccess(context.supabase, context.userId);
    const { error } = await context.supabase.from("pathway_entries").insert({
      person_id: data.personId,
      kind: data.kind,
      body: data.body,
      entry_date: data.entryDate,
      author_id: context.userId,
      author_name: await authorName(context.supabase, context.userId),
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deletePathwayEntry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: idSchema }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPathwayAccess(context.supabase, context.userId);
    const { data: gone, error } = await context.supabase.from("pathway_entries").delete().eq("id", data.id).select("id");
    if (error) throw new Error(error.message);
    if (!gone || gone.length === 0) throw new Error("Only the person who wrote an entry, or core staff, can remove it.");
    return { ok: true };
  });

export const deletePathwayPerson = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: idSchema }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPathwayAccess(context.supabase, context.userId);
    const { error } = await context.supabase.from("pathway_people").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
