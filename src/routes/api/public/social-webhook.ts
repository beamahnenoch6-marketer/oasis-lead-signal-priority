import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

/**
 * Public webhook endpoint for external webhook managers (e.g. automation
 * engines, channel connectors) that POST a social post for publishing.
 *
 * Flow:
 *  1. Validate the incoming payload.
 *  2. Load the platform-wide Meta credentials from `meta_platform_settings`.
 *  3. Run the Facebook feed publish and the Instagram 3-step container
 *     workflow (server-side, credentials never leave the backend).
 *  4. Return a JSON summary — 200 on success so the webhook manager can
 *     validate the connection.
 */
const payloadSchema = z.object({
  title: z.string().trim().max(200).optional(),
  message: z.string().trim().min(1, "message is required").max(10000),
  body: z.string().trim().max(10000).optional(),
  hashtags: z.string().trim().max(1000).optional(),
  link: z.string().trim().url().max(2000).nullable().optional(),
  image_url: z.string().trim().max(2000).nullable().optional(),
  platforms: z.array(z.enum(["facebook", "instagram"])).optional(),
  post_id: z.string().trim().max(64).optional(),
  source: z.string().trim().max(64).optional(),
  dry_run: z.boolean().optional(),
});

const JSON_HEADERS = { "content-type": "application/json" } as const;

export const Route = createFileRoute("/api/public/social-webhook")({
  server: {
    handlers: {
      // Lets the webhook manager probe the endpoint before sending data.
      GET: async () =>
        Response.json(
          { ok: true, endpoint: "social-webhook", accepts: "POST" },
          { status: 200 },
        ),

      POST: async ({ request }) => {
        const { authorizePublicEngineCall } = await import("@/lib/engine.server");
        if (!authorizePublicEngineCall(request)) {
          return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), {
            status: 401,
            headers: JSON_HEADERS,
          });
        }
        let raw: unknown;
        try {
          raw = await request.json();
        } catch {
          return new Response(JSON.stringify({ ok: false, error: "Invalid JSON body" }), {
            status: 400,
            headers: JSON_HEADERS,
          });
        }

        const parsed = payloadSchema.safeParse(raw);
        if (!parsed.success) {
          return new Response(
            JSON.stringify({
              ok: false,
              error: "Payload validation failed",
              issues: parsed.error.issues.map((i) => ({
                field: i.path.join("."),
                message: i.message,
              })),
            }),
            { status: 400, headers: JSON_HEADERS },
          );
        }

        const input = parsed.data;
        const message = [input.message || input.body || "", input.hashtags ?? ""]
          .filter(Boolean)
          .join("\n\n");

        const targets = input.platforms?.length
          ? [...input.platforms]
          : ["facebook", "instagram"];

        if (input.dry_run) {
          return new Response(
            JSON.stringify({
              ok: true,
              dry_run: true,
              accepted: { message, link: input.link ?? null, image_url: input.image_url ?? null, platforms: targets },
            }),
            { status: 200, headers: JSON_HEADERS },
          );
        }

        const { enqueueDelivery, runDeliveryAttempt, getDelivery } = await import(
          "@/lib/webhook-queue.server"
        );

        const deliveryId = await enqueueDelivery({
          source: input.source ?? "webhook",
          postId: input.post_id ?? null,
          payload: {
            message,
            link: input.link ?? null,
            image_url: input.image_url ?? null,
            title: input.title ?? null,
          },
          platforms: targets,
        });

        if (!deliveryId) {
          return new Response(
            JSON.stringify({ ok: false, error: "Could not queue the delivery." }),
            { status: 500, headers: JSON_HEADERS },
          );
        }

        const row = await getDelivery(deliveryId);
        if (!row) {
          return new Response(
            JSON.stringify({ ok: false, error: "Queued delivery could not be read back." }),
            { status: 500, headers: JSON_HEADERS },
          );
        }

        const attempt = await runDeliveryAttempt(row);

        // Transient Meta failures stay queued and retry with backoff, so the
        // webhook manager gets a 202 (accepted) rather than a hard failure.
        if (attempt.status === "queued") {
          return new Response(
            JSON.stringify({
              ok: true,
              queued: true,
              delivery_id: deliveryId,
              retry_at: attempt.retryAt,
              results: attempt.results,
              message: "Accepted — publishing is queued and will retry automatically.",
            }),
            { status: 202, headers: JSON_HEADERS },
          );
        }

        if (attempt.status !== "succeeded") {
          return new Response(
            JSON.stringify({
              ok: false,
              delivery_id: deliveryId,
              error: "Publishing failed permanently",
              results: attempt.results,
            }),
            { status: 502, headers: JSON_HEADERS },
          );
        }

        return new Response(
          JSON.stringify({
            ok: true,
            delivery_id: deliveryId,
            post_id: input.post_id ?? null,
            results: attempt.results,
          }),
          { status: 200, headers: JSON_HEADERS },
        );
      },
    },
  },
});
