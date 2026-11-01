import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/**
 * Scheduled trigger for the affiliate content engine: plan posts for accounts
 * whose schedule is due, then publish every queued post whose time has come.
 */
export const Route = createFileRoute("/api/public/affiliate/run")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;

        const { runDueAffiliateEngines } = await import("@/lib/affiliate-engine.server");
        const result = await runDueAffiliateEngines();
        return Response.json({ ok: true, ...result });
      },
    },
  },
});
