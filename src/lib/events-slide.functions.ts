import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/require-auth";
import { findSlideItemId, isPlanForSunday, isSlideJpeg, slideFilename, supersededSlideIds } from "@/lib/events-slide";

type SaveResult = { ok: true; filename: string; planDate: string } | { ok: false; error: string };

export const saveEventsSlideToPco = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      sundayIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      jpgBase64: z.string().min(100).max(14_000_000).regex(/^[A-Za-z0-9+/]+=*$/),
    }).parse(d),
  )
  .handler(async ({ data, context }): Promise<SaveResult> => {
    const { data: roles } = await context.supabase.from("user_roles").select("role")
      .eq("user_id", context.userId).in("role", ["core", "meeting"]);
    if (!roles?.length) throw new Error("Core or meeting staff access required.");
    const bytes = new Uint8Array(Buffer.from(data.jpgBase64, "base64"));
    if (!isSlideJpeg(bytes)) return { ok: false, error: "That isn't a slide image, so nothing was saved." };
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: cfg } = await supabaseAdmin.from("pco_services_config").select("sunday_service_type_id").eq("id", true).maybeSingle();
      const serviceTypeId = cfg?.sunday_service_type_id;
      if (!serviceTypeId) return { ok: false, error: "No Sunday service is set in Settings → Planning Center Services." };
      const pco = await import("@/server/pco-services.server");
      const filename = slideFilename(data.sundayIso);
      // Attach to Announcement 1 in the selected Sunday's own plan, never a later plan standing in for it.
      const plan = await pco.findNextUpcomingPlan(serviceTypeId, data.sundayIso);
      if (!plan || !isPlanForSunday(plan.sort_date, data.sundayIso)) {
        return { ok: false, error: `There's no Planning Center plan for ${data.sundayIso}, so the slide wasn't saved.` };
      }
      const itemId = findSlideItemId(await pco.listPlanItems(serviceTypeId, plan.id));
      if (!itemId) {
        return { ok: false, error: `The ${data.sundayIso} plan has no "Announcement 1" item, so the slide wasn't saved.` };
      }
      const before = await pco.listPlanItemFiles(serviceTypeId, plan.id, itemId);
      const newId = await pco.addPlanItemFile(serviceTypeId, plan.id, itemId, filename, bytes, "image/jpeg");
      // Only the newest slide stays: remove the ones the Hub attached here before, and any it left in the
      // service type files (the earlier destination). A failed clean-up never fails the save.
      for (const id of supersededSlideIds(before, newId)) {
        try {
          await pco.deletePlanItemFile(serviceTypeId, plan.id, itemId, id);
        } catch (e) {
          console.error("Removing earlier events slide failed", e);
        }
      }
      try {
        for (const id of supersededSlideIds(await pco.listServiceTypeFiles(serviceTypeId), newId)) {
          await pco.deleteServiceTypeFile(serviceTypeId, id);
        }
      } catch (e) {
        console.error("Removing events slide from service type files failed", e);
      }
      return { ok: true, filename, planDate: data.sundayIso };
    } catch (e) {
      console.error("Save events slide to PCO failed", e);
      return { ok: false, error: "Couldn't save the slide to Planning Center. Please try again." };
    }
  });
