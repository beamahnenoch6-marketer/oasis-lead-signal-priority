import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/stripe/webhook")({
  server: { handlers: { POST: async ({ request }) => {
    const { getStripeWebhookSecret } = await import("@/lib/stripe-keys.server");
    const secret = await getStripeWebhookSecret();
    if (!secret) return new Response("Payments not configured", { status: 503 });
    const raw = await request.text();
    const { validStripeSignature } = await import("@/lib/payment-signature.server");
    if (!validStripeSignature(raw, request.headers.get("stripe-signature") ?? "", secret)) return new Response("Invalid signature", { status: 401 });
    let event: { type?: string; data?: { object?: { id?: string; metadata?: { kind?: string; purchase_id?: string } } } };
    try { event = JSON.parse(raw); } catch { return new Response("Bad payload", { status: 400 }); }
    if (!["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type ?? "")) return new Response("ok");
    const session = event.data?.object;
    const kind = session?.metadata?.kind;
    const id = session?.metadata?.purchase_id;
    if (!id || !/^[0-9a-f-]{36}$/.test(id) || (kind !== "credits" && kind !== "studio" && kind !== "invoice")) return new Response("ok");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table = kind === "credits" ? "credit_purchases" : kind === "studio" ? "studio_credit_purchases" : "payment_schedules";
    const { data: row } = await supabaseAdmin.from(table).select("*").eq("id", id).maybeSingle();
    const record = row as unknown as { method?: string; payment_ref?: string; provider_ref?: string; reference?: string } | null;
    const ref = kind === "credits" ? record?.payment_ref : kind === "studio" ? record?.provider_ref : record?.reference;
    if (record?.method !== "stripe" || ref !== session?.id) return new Response("ok");
    const { verifyAccountPayment } = await import("@/lib/account-payments.server");
    const paid = await verifyAccountPayment(kind, id);
    return new Response(paid ? "ok" : "Payment verification pending", { status: paid ? 200 : 503 });
  } } },
});