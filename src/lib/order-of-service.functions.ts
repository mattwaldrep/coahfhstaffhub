import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/require-auth";
import type { OrderOfService } from "@/lib/order-of-service-pdf";

export const getOrderOfService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ sundayIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).parse(d))
  .handler(async ({ data, context }): Promise<{ ok: true; order: OrderOfService; publicView: "already_on" | "switched_on" | "failed" } | { ok: false; error: string }> => {
    const { data: roles } = await context.supabase.from("user_roles").select("role")
      .eq("user_id", context.userId).in("role", ["core", "meeting"]);
    if (!roles?.length) throw new Error("Core or meeting staff access required.");
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: cfg } = await supabaseAdmin.from("pco_services_config").select("sunday_service_type_id").eq("id", true).maybeSingle();
      const serviceTypeId = cfg?.sunday_service_type_id;
      if (!serviceTypeId) return { ok: false, error: "No Sunday service is set in Settings → Planning Center Services." };
      const pco = await import("@/server/pco-services.server");
      const plan = await pco.findNextUpcomingPlan(serviceTypeId, data.sundayIso);
      if (!plan) return { ok: false, error: `No Sunday plan found on or after ${data.sundayIso}.` };
      const order = await pco.getPlanOrderOfService(serviceTypeId, plan.id);
      if (!order.sections.length) return { ok: false, error: "That Sunday plan has no service items yet." };
      // The PDF never depends on this: a failed switch is reported, not fatal.
      let publicView: "already_on" | "switched_on" | "failed" = "failed";
      try {
        publicView = (await pco.ensurePlanPublic(serviceTypeId, plan.id)) ? "switched_on" : "already_on";
      } catch (e) {
        console.error("Enable public view failed", e);
      }
      return { ok: true, order, publicView };
    } catch (e) {
      console.error("Order of service failed", e);
      return { ok: false, error: "Couldn't load the Sunday plan from Planning Center. Please try again." };
    }
  });
