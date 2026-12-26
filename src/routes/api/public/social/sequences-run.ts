import { createFileRoute } from "@tanstack/react-router";

/** Hourly timer endpoint: publishes sequence items whose posting time has arrived. Only the database timer holds the key. */
export const Route = createFileRoute("/api/public/social/sequences-run")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const sent = request.headers.get("x-runner-token") ?? "";
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const row = await supabaseAdmin.from("social_sequence_runner").select("token").maybeSingle();
        const token = row.data?.token ?? "";
        const enc = new TextEncoder();
        const [a, b] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(sent)), crypto.subtle.digest("SHA-256", enc.encode(token))]);
        const x = new Uint8Array(a), y = new Uint8Array(b);
        let diff = 0;
        for (let i = 0; i < x.length; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
        if (!token || diff !== 0) return Response.json({ ok: false }, { status: 401 });
        const { runDueSequences } = await import("@/lib/social-sequences.server");
        try { return Response.json({ ok: true, ...(await runDueSequences()) }); }
        catch { return Response.json({ ok: false }, { status: 500 }); }
      },
    },
  },
});
