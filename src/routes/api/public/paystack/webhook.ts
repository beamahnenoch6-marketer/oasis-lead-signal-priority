import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

export const Route = createFileRoute("/api/public/paystack/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { getPaystackSecret } = await import("@/lib/paystack-keys.server");
        const secret = await getPaystackSecret();
        if (!secret) return new Response("Payments not configured", { status: 503 });

        const body = await request.text();
        const signature = request.headers.get("x-paystack-signature") ?? "";
        const expected = createHmac("sha512", secret).update(body).digest("hex");
        const a = Buffer.from(signature);
        const b = Buffer.from(expected);
        if (a.length !== b.length || !timingSafeEqual(a, b))
          return new Response("Invalid signature", { status: 401 });

        let event: { event?: string; data?: { reference?: string; status?: string } };
        try {
          event = JSON.parse(body);
        } catch {
          return new Response("Bad payload", { status: 400 });
        }

        const reference = event.data?.reference;
        if (event.event !== "charge.success" || !reference) return new Response("ok");

        if (reference.startsWith("cr_")) {
          const { verifyPaystackCredit } = await import("@/lib/credits-paystack.server");
          await verifyPaystackCredit(reference);
          return new Response("ok");
        }

        if (reference.startsWith("sc_")) {
          const { verifyPaystackStudio } = await import("@/lib/credits-paystack.server");
          await verifyPaystackStudio(reference);
          return new Response("ok");
        }

        if (/^iv_[0-9a-f-]{36}$/.test(reference)) {
          const { verifyAccountPayment } = await import("@/lib/account-payments.server");
          const paid = await verifyAccountPayment("invoice", reference.slice(3));
          return new Response(paid ? "ok" : "Payment verification pending", { status: paid ? 200 : 503 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { releaseComboOrder } = await import("@/lib/reseller.server");
        await releaseComboOrder(supabaseAdmin as never, reference, reference);
        return new Response("ok");
      },
    },
  },
});
