import { createFileRoute } from "@tanstack/react-router";

/**
 * Worker endpoint that drains queued social deliveries whose backoff has
 * elapsed. Safe to call on a schedule (cron) — it only returns counts.
 * When WEBHOOK_WORKER_SECRET is set, callers must send it as `x-worker-key`.
 */
const JSON_HEADERS = { "content-type": "application/json" } as const;

async function drain(request: Request): Promise<Response> {
  const secret = process.env["WEBHOOK_WORKER_SECRET"];
  if (secret && request.headers.get("x-worker-key") !== secret) {
    return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }

  const { processDueDeliveries } = await import("@/lib/webhook-queue.server");
  const summary = await processDueDeliveries(10);
  return new Response(JSON.stringify({ ok: true, ...summary }), {
    status: 200,
    headers: JSON_HEADERS,
  });
}

export const Route = createFileRoute("/api/public/social-webhook-retry")({
  server: {
    handlers: {
      GET: async ({ request }) => drain(request),
      POST: async ({ request }) => drain(request),
    },
  },
});
