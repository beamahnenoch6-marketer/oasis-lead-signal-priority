import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/**
 * Scheduled trigger for the awareness engine. Every enabled account whose
 * cadence is due gets one new post, published automatically when that account
 * has automatic posting switched on.
 */
export const Route = createFileRoute("/api/public/awareness/run")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;

        const { runDueAwarenessEngines } = await import("@/lib/awareness.server");
        const { runDueHomeStyleAutomation } = await import("@/lib/home-style-automation.server");
        const { runDueStoreAutomations } = await import("@/lib/store-automation.server");
        const [result, homeStyle, stores] = await Promise.all([
          runDueAwarenessEngines(),
          runDueHomeStyleAutomation(),
          runDueStoreAutomations(),
        ]);
        return Response.json({ ok: true, ...result, home_style: homeStyle, store_automation: stores });
      },
    },
  },
});
