import { createFileRoute } from "@tanstack/react-router";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "apikey, x-api-key, authorization, content-type",
  "Access-Control-Max-Age": "86400",
} as const;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

const STAGES = ["scored", "routed", "delivered", "error"] as const;
type Stage = (typeof STAGES)[number];

function toStage(value: unknown): Stage {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (raw === "success" || raw === "complete" || raw === "completed") return "delivered";
  if (raw === "failed" || raw === "failure") return "error";
  return (STAGES as readonly string[]).includes(raw) ? (raw as Stage) : "scored";
}

function toReasoning(value: unknown): string[] | null {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).slice(0, 400)).slice(0, 20);
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return value
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.slice(0, 400))
      .slice(0, 20);
  }
  return null;
}

function toScore(value: unknown): number | null {
  const num = typeof value === "string" ? Number(value) : value;
  if (typeof num !== "number" || !Number.isFinite(num)) return null;
  return Math.max(0, Math.min(100, Math.round(num)));
}

/**
 * Public callback from the automation engine as a lead moves through the
 * pipeline: scoring → routing → delivery. Server-to-server only; authenticated
 * with the project API key, never a user session.
 */
export const Route = createFileRoute("/api/public/engine/lead-status")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 200, headers: CORS_HEADERS }),

      POST: async ({ request }) => {
        const { authorizePublicEngineCall, scoreToTier } = await import("@/lib/engine.server");
        if (!authorizePublicEngineCall(request)) {
          return json({ error: "Unauthorized" }, 401);
        }

        let body: Record<string, unknown>;
        try {
          body = (await request.json()) as Record<string, unknown>;
        } catch {
          return json({ error: "Invalid JSON" }, 400);
        }
        if (!body || typeof body !== "object") return json({ error: "Invalid JSON" }, 400);

        // Accept the nested telemetry shape (lead_summary / qualification /
        // routing) as well as the flat one by lifting nested keys to the top.
        const group = (key: string): Record<string, unknown> => {
          const v = body[key];
          return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
        };
        const qualification = group("qualification");
        const routing = group("routing");
        const summary = group("lead_summary");
        body = {
          ...summary,
          ...body,
          score: body['score'] ?? qualification['score'],
          reasoning: body['reasoning'] ?? qualification['reasoning'],
          tier: body['tier'] ?? qualification['tier'],
          routed_to: body['routed_to'] ?? routing['routed_to'],
          stage: body['stage'] ?? body['status'],
        };


        const leadId = typeof body['lead_id'] === "string" ? body['lead_id'].trim() : "";
        if (!leadId) return json({ error: "lead_id is required" }, 400);

        const stage = toStage(body['stage']);
        const score = toScore(body['score']);
        const reasoning = toReasoning(body['reasoning']);
        const rawRoutedTo =
          typeof body['routed_to'] === "string" ? body['routed_to'].trim().slice(0, 120) : "";
        // Mock/placeholder values are accepted: the engine may report a stage
        // before a real destination is connected in KnL Engine.
        const isPlaceholder = ["", "none", "null", "undefined", "n/a", "-"].includes(
          rawRoutedTo.toLowerCase(),
        );
        const routedTo = isPlaceholder ? null : rawRoutedTo;
        const message = typeof body['message'] === "string" ? body['message'].slice(0, 400) : null;
        const userId = typeof body['user_id'] === "string" ? body['user_id'].trim().slice(0, 120) : null;
        const sourceId = typeof body['source_id'] === "string" ? body['source_id'].trim().slice(0, 120) : null;

        const patch: Record<string, unknown> = { status: stage };
        if (score !== null) {
          patch['score'] = score;
          patch['tier'] = scoreToTier(score);
        }
        if (reasoning) patch['reasoning'] = reasoning;
        if (routedTo) patch['routed_to'] = routedTo;
        if (sourceId) patch['source'] = sourceId;
        if (stage === "delivered") patch['delivered_at'] = new Date().toISOString();


        // Ephemeral live view: keep what the engine sent in memory only (TTL-based).
        try {
          const { rememberEngineLead } = await import("@/lib/engine-buffer.server");
          rememberEngineLead({
            leadId,
            stage,
            score,
            tier: score !== null ? scoreToTier(score) : null,
            routedTo,
            reasoning,
            message,
            userId,
            sourceId,
            body,
          });
        } catch {
          // non-fatal
        }

        const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

          // Unknown / non-UUID identifiers must not break the callback: we create
          // the lead row so the engine's status always lands somewhere.
          const isUuid = UUID_RE.test(leadId);
          const rowId = isUuid ? leadId : crypto.randomUUID();

          const { data, error } = await supabaseAdmin
            .from("leads")
            .update(patch as never)
            .eq("id", rowId)
            .select("id")
            .maybeSingle();

          let resolvedId = data?.id ?? null;

          if (error || !resolvedId) {
            const { data: created, error: insertError } = await supabaseAdmin
              .from("leads")
              .upsert(
                {
                  id: rowId,
                  channel: "Automation engine",
                  source: sourceId ?? "engine-callback",
                  ...patch,
                  payload: {
                    external_lead_id: leadId,
                    ...(userId ? { user_id: userId } : {}),
                    ...(sourceId ? { source_id: sourceId } : {}),
                  } as never,
                } as never,

                { onConflict: "id" },
              )
              .select("id")
              .maybeSingle();

            if (insertError || !created) {
              return json({ error: "Could not update lead" }, 500);
            }
            resolvedId = created.id;
          }

          // Event logging and any downstream dispatch must never fail the callback.
          try {
            await supabaseAdmin.from("engine_events").insert({
              lead_id: resolvedId,
              stage,
              level: stage === "error" ? "error" : "info",
              message:
                message ??
                (stage === "scored"
                  ? `Scored ${score ?? "—"}`
                  : stage === "routed"
                    ? `Routed to ${routedTo ?? "unassigned destination"}`
                    : stage === "delivered"
                      ? "Delivered to destination"
                      : "Pipeline error"),
              detail: {
                ...(userId ? { user_id: userId } : {}),
                ...(sourceId ? { source_id: sourceId } : {}),
                ...(routedTo ? { routed_to: routedTo } : {}),
              } as never,
            });

          } catch {
            // non-fatal
          }

          return json({
            ok: true,
            lead_id: resolvedId,
            stage,
            message: `Lead status successfully updated to ${stage}`,
          });
        } catch {
          return json({ error: "Could not update lead" }, 500);
        }


      },
    },
  },
});
