import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/require-auth";
import { assertMeetingRole, resolveSince } from "./pco-forms.server";
import {
  attestationUntil,
  parseAttestationItems,
  type AttestationResponse,
  type AttestationSubmission,
} from "./cash-attestation";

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

export const listCashAttestations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        meetingId: z.string().uuid(),
        meetingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<AttestationResponse> => {
    await assertMeetingRole(context.supabase, context.userId);
    const { since, sinceLabel } = await resolveSince(data.meetingId);
    const fail = (error: string): AttestationResponse => ({ submissions: [], sinceLabel, error });

    const rawUrl = endpointUrl();
    const secret = process.env["STAFF_HUB_SHARED_SECRET"];
    if (!rawUrl || !secret) return fail("The Sunday Ops connection isn't set up.");

    try {
      const u = new URL(rawUrl);
      u.searchParams.set("since", since);
      u.searchParams.set("until", attestationUntil(data.meetingDate));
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
      return { submissions, sinceLabel };
    } catch (e) {
      console.error("cash attestation fetch error", e);
      return fail("Sunday Ops couldn't be reached.");
    }
  });
