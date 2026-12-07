import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/require-auth";
import { assertMeetingRole, resolveSince } from "./pco-forms.server";
import { fetchAttestations, recordIntakes } from "./cash-attestation.server";
import { attestationUntil, type AttestationResponse } from "./cash-attestation";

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
    const { submissions, error } = await fetchAttestations(since, attestationUntil(data.meetingDate));
    if (error) return { submissions: [], sinceLabel, error };
    await recordIntakes(context.supabase, submissions);
    return { submissions, sinceLabel };
  });
