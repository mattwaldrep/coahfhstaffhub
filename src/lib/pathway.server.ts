import { isDevRequest, REDACTED_NOTE, fakeName } from "./dev-redact.server";
import { supabaseAdmin } from "./admin.server";
import { fetchCareList } from "@/server/pco.server";
import type { PathwayEntry, PathwayPerson } from "./pathway";

export const PATHWAY_ROLES = ["core", "meeting", "extended", "elder"] as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function assertPathwayAccess(supabase: any, userId: string) {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .in("role", [...PATHWAY_ROLES]);
  if (!data || data.length === 0) throw new Error("The Discipleship Pathway is available to staff and elders.");
}

/** Names and note text never leave the published site (church AI policy). */
export const pathwayRedacted = () => isDevRequest();

/** Name shown when the person is not on the live care list: the saved name, or a stand-in in preview. */
export function fallbackName(p: PathwayPerson): string {
  return isDevRequest() ? fakeName(p.pco_person_id ?? p.id) : p.full_name;
}

export function redactEntry(e: PathwayEntry): PathwayEntry {
  return { ...e, body: e.body ? REDACTED_NOTE : "" };
}

export interface CareListPerson {
  id: string;
  name: string;
}

/**
 * The elder care list (Planning Center), names only. Call only after
 * assertPathwayAccess. fetchCareList already swaps in stand-in names on
 * non-published hosts, so nothing here bypasses redaction.
 */
export async function loadCareListNames(): Promise<{ people: CareListPerson[]; error: string | null }> {
  const { data: cfg } = await supabaseAdmin
    .from("elder_pco_config")
    .select("list_id, assigned_elder_field_id, spiritual_health_field_id, elevated_care_field_id")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!cfg?.list_id) {
    return { people: [], error: "The elder care list isn't set up yet (Elders → Settings)." };
  }
  // Same field ids as the elder care page, so both share one cached pull.
  const field_ids = [cfg.assigned_elder_field_id, cfg.spiritual_health_field_id, cfg.elevated_care_field_id].filter(
    (v): v is string => typeof v === "string" && v.length > 0,
  );
  try {
    const people = await fetchCareList({ list_id: cfg.list_id, field_ids });
    return { people: people.map((p) => ({ id: p.id, name: p.name })), error: null };
  } catch (e) {
    console.error("pathway care list", e instanceof Error ? e.message : e);
    return { people: [], error: "Planning Center couldn't be reached, so the people list is unavailable right now." };
  }
}
