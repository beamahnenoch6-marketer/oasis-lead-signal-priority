import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const intakeSchema = z.object({
  company: z.string().max(200).optional(),
  contact_name: z.string().max(200).optional(),
  email: z.string().email().max(200).optional(),
  phone: z.string().max(60).optional(),
  partner_id: z.string().uuid().optional(),
  channel: z.string().max(60).default("unknown"),
  source: z.string().max(120).optional(),
  description: z.string().max(2000).optional(),
  payload: z.record(z.string(), z.any()).default({}),
});

/**
 * Inbound lead capture. Lead sources (or the automation engine) POST here;
 * the lead is persisted as `captured` and pushed to the engine for scoring.
 */
export const Route = createFileRoute("/api/public/engine/intake")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { authorizePublicEngineCall, callEngine } = await import("@/lib/engine.server");
        if (!authorizePublicEngineCall(request)) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid JSON" }, { status: 400 });
        }

        const parsed = intakeSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Invalid payload" }, { status: 400 });
        }

        // Every inbound request carries a description of what is being asked
        // for, so the automation engine knows the purpose of the payload.
        const description =
          parsed.data.description?.trim() ||
          String(parsed.data.payload['description'] ?? parsed.data.payload['message'] ?? "").trim() ||
          `Enquiry from ${parsed.data.contact_name ?? parsed.data.company ?? parsed.data.email ?? "an unknown contact"} via ${parsed.data.channel}.`;
        const enrichedPayload = { ...parsed.data.payload, description };

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin
          .from("leads")
          .insert({
            company: parsed.data.company ?? null,
            contact_name: parsed.data.contact_name ?? null,
            email: parsed.data.email ?? null,
            phone: parsed.data.phone ?? null,
            channel: parsed.data.channel,
            source: parsed.data.source ?? null,
            status: "captured",
            partner_id: parsed.data.partner_id ?? null,
            payload: enrichedPayload as never,
          })
          .select("id")
          .single();

        if (error || !data) {
          return Response.json({ error: "Could not store lead" }, { status: 500 });
        }

        await supabaseAdmin.from("engine_events").insert({
          lead_id: data.id,
          stage: "intake",
          message: `Captured ${parsed.data.company ?? parsed.data.email ?? "lead"} via ${parsed.data.channel}`,
        });

        // Mirror the enquiry into the KnL acquisition pipeline, once per contact.
        const contact = parsed.data.email ?? parsed.data.phone ?? null;
        if (contact) {
          const [{ data: byEmail }, { data: byPhone }] = await Promise.all([
            supabaseAdmin.from("prospects").select("id").eq("email", contact).limit(1),
            supabaseAdmin.from("prospects").select("id").eq("phone", contact).limit(1),
          ]);
          const seen = [...(byEmail ?? []), ...(byPhone ?? [])];
          if (seen.length === 0) {
            await supabaseAdmin.from("prospects").insert({
              company: parsed.data.company ?? null,
              contact_name: parsed.data.contact_name ?? null,
              email: parsed.data.email ?? null,
              phone: parsed.data.phone ?? null,
              source: "engine",
              stage: "new",
              lead_id: data.id,
              notes: `Arrived through engine intake (${parsed.data.channel}).`,
            });
          }
        }

        const { buildLeadDispatchPayload, maskSensitive, toEnginePayload } = await import(
          "@/lib/engine.server"
        );
        const dispatch = await buildLeadDispatchPayload({
          lead_id: data.id,
          company: parsed.data.company ?? null,
          contact_name: parsed.data.contact_name ?? null,
          email: parsed.data.email ?? null,
          phone: parsed.data.phone ?? null,
          channel: parsed.data.channel,
          source: parsed.data.source ?? null,
          payload: enrichedPayload,
          partnerId: parsed.data.partner_id ?? null,
        });
        const outbound = {
          ...toEnginePayload(dispatch.body as unknown as Record<string, unknown>),
          description,
        };
        const forwarded = await callEngine("ENGINE_INTAKE_URL", outbound);


        await supabaseAdmin.from("engine_events").insert({
          lead_id: data.id,
          stage: "dispatch",
          level: forwarded.ok ? "info" : "error",
          message: forwarded.ok
            ? `Payload sent to engine (tier ${dispatch.body.tier}, destination ${String(
                (dispatch.body.destination_config as Record<string, unknown>)?.['provider'] ?? "none",
              )})`
            : `Engine dispatch failed (${forwarded.status ?? 0}): ${forwarded.detail ?? "unknown error"}`,
          detail: maskSensitive(outbound) as never,
        });

        return Response.json({ ok: true, lead_id: data.id, forwarded: forwarded.ok });
      },
    },
  },
});
