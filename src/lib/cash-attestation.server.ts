import { parseAttestationItems, type AttestationSubmission } from "./cash-attestation";
import { chicagoDate, findCashAmountCents, sundayOnOrBefore } from "./cash-giving";

const ENDPOINT_PATH = "/functions/v1/public-cash-giving-attestation";

/** Sunday Ops serves every Hub feed from one host; reuse it unless an explicit URL is set. */
function endpointUrl(): string | null {
  const explicit = process.env["SUNDAY_OPS_CASH_ATTESTATION_URL"];
  if (explicit) return explicit;
  const sibling = process.env["SUNDAY_OPS_FEEDBACK_URL"];
  if (!sibling) return null;
  try {
    return new URL(ENDPOINT_PATH, new URL(sibling).origin).toString();
  } catch {
    return null;
  }
}

export async function fetchAttestations(
  since: string,
  until?: string,
): Promise<{ submissions: AttestationSubmission[]; error?: string }> {
  const fail = (error: string) => ({ submissions: [], error });
  const rawUrl = endpointUrl();
  const secret = process.env["STAFF_HUB_SHARED_SECRET"];
  if (!rawUrl || !secret) return fail("The Sunday Ops connection isn't set up.");

  try {
    const u = new URL(rawUrl);
    u.searchParams.set("since", since);
    if (until) u.searchParams.set("until", until);
    const res = await fetch(u.toString(), { method: "GET", headers: { "x-shared-secret": secret } });
    if (res.status === 404) {
      return fail("Sunday Ops isn't sharing the Cash Giving Attestation form with the Hub yet.");
    }
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      console.error("cash attestation fetch failed", res.status, txt.slice(0, 300));
      return fail(`Sunday Ops couldn't be reached (error ${res.status}).`);
    }
    const json = (await res.json()) as { submissions?: unknown };
    const rows = Array.isArray(json?.submissions) ? (json.submissions as Record<string, unknown>[]) : [];
    const submissions: AttestationSubmission[] = rows.map((s) => {
      const { entries, photos } = parseAttestationItems(s?.["checked_items"]);
      return {
        id: String(s?.["id"] ?? ""),
        submitted_by: typeof s?.["submitted_by"] === "string" ? (s["submitted_by"] as string) : null,
        created_at: typeof s?.["created_at"] === "string" ? (s["created_at"] as string) : "",
        submission_date: typeof s?.["submission_date"] === "string" ? (s["submission_date"] as string) : null,
        entries,
        photos,
      };
    });
    return { submissions };
  } catch (e) {
    console.error("cash attestation fetch error", e);
    return fail("Sunday Ops couldn't be reached.");
  }
}

/**
 * Add each attestation to the cash log once. Existing rows are left alone so
 * a total that staff corrected in the Hub is never overwritten.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function recordIntakes(supabase: any, submissions: AttestationSubmission[]): Promise<void> {
  const rows = submissions
    .filter((s) => s.id && s.created_at)
    .map((s) => ({
      attestation_id: s.id,
      sunday_date: sundayOnOrBefore(chicagoDate(s.created_at)),
      submitted_by: s.submitted_by,
      submitted_at: s.created_at,
      amount_cents: findCashAmountCents(s.entries),
    }));
  if (rows.length === 0) return;
  const { error } = await supabase
    .from("cash_giving_intakes")
    .upsert(rows, { onConflict: "attestation_id", ignoreDuplicates: true });
  if (error) console.error("cash intake record failed", error.message);
}
