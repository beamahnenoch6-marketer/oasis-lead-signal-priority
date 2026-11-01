import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { authorizePublicEngineCall } from "@/lib/engine.server";

/**
 * Strict callback contract. Unknown keys are rejected so a malformed
 * pipeline payload can never write arbitrary columns.
 */
const schema = z
  .object({
    id: z.string().uuid(),
    run_id: z.string().min(1).max(200).nullable().optional(),
    stage: z.enum(["drafting", "generating", "completed", "failed"]).optional(),
    body: z.string().min(1).max(50000).optional(),
    status: z.enum(["drafting", "review", "scheduled"]).optional(),
    automation_status: z.enum(["processing", "done", "failed"]).optional(),
    error: z.string().max(2000).nullable().optional(),
  })
  .strict();

/** Callback the automated content pipeline uses to return generated content. */
export const Route = createFileRoute("/api/public/engine/content-result")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!authorizePublicEngineCall(request)) {
          return new Response("Unauthorized", { status: 401 });
        }

        const raw = await request.json().catch(() => null);
        const parsed = schema.safeParse(raw);
        if (!parsed.success) {
          return Response.json(
            {
              ok: false,
              error: "Invalid payload",
              issues: parsed.error.issues.map((i) => ({
                path: i.path.join("."),
                message: i.message,
              })),
            },
            { status: 400 },
          );
        }
        const { id, body, status, automation_status, error, run_id, stage } = parsed.data;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { logContentEvent } = await import("@/lib/content.server");

        // The idea must exist and must already have been dispatched.
        const { data: item } = await supabaseAdmin
          .from("content_items")
          .select("id, automation_status, automation_run_id, dispatched_at")
          .eq("id", id)
          .maybeSingle();
        if (!item) {
          return Response.json({ ok: false, error: "Unknown content id" }, { status: 404 });
        }
        if (!item.dispatched_at) {
          return Response.json(
            { ok: false, error: "Content was never submitted to the pipeline" },
            { status: 409 },
          );
        }
        const knownRun = item.automation_run_id as string | null;
        if (knownRun && run_id && knownRun !== run_id) {
          await logContentEvent(id, "failed", "Rejected callback: run id mismatch", {
            level: "error",
            detail: { expected: knownRun, received: run_id },
          });
          return Response.json({ ok: false, error: "Run id mismatch" }, { status: 409 });
        }

        const finalAutomation = automation_status ?? (error ? "failed" : body ? "done" : "processing");
        if (finalAutomation === "done" && !body) {
          return Response.json(
            { ok: false, error: "A completed callback must include the generated body" },
            { status: 400 },
          );
        }

        const patch: Record<string, unknown> = {
          automation_status: finalAutomation,
          automation_error: finalAutomation === "failed" ? (error ?? "Pipeline reported a failure") : null,
        };
        if (body !== undefined) patch['body'] = body;
        if (status) patch['status'] = status;
        else if (finalAutomation === "done") patch['status'] = "review";
        if (run_id) patch['automation_run_id'] = run_id;

        const { error: dbError } = await supabaseAdmin
          .from("content_items")
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .update(patch as any)
          .eq("id", id);
        if (dbError) return Response.json({ ok: false, error: dbError.message }, { status: 500 });

        const eventStage =
          stage ?? (finalAutomation === "done" ? "completed" : finalAutomation === "failed" ? "failed" : "generating");
        await logContentEvent(
          id,
          eventStage,
          finalAutomation === "failed"
            ? (error ?? "Pipeline reported a failure")
            : finalAutomation === "done"
              ? "Draft returned by the automated pipeline"
              : "Pipeline is generating the draft",
          {
            level: finalAutomation === "failed" ? "error" : "info",
            detail: { run_id: run_id ?? knownRun ?? null, chars: body?.length ?? null },
          },
        );

        return Response.json({ ok: true });
      },
    },
  },
});
