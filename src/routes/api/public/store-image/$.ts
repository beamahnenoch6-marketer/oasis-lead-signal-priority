import { createFileRoute } from "@tanstack/react-router";

/**
 * Public read endpoint for listing photos.
 *
 * Uploads live in a private `store-media` bucket (only the owner can write).
 * Shoppers read them through this route so a stored image URL is a stable,
 * permanently working link — no signed-URL expiry.
 */
export const Route = createFileRoute("/api/public/store-image/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = decodeURIComponent((params as { _splat?: string })._splat ?? "");
        if (!path || path.includes("..")) return new Response("Not found", { status: 404 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("store-media").download(path);
        if (error || !data) return new Response("Not found", { status: 404 });

        return new Response(await data.arrayBuffer(), {
          headers: {
            "content-type": data.type || "application/octet-stream",
            "cache-control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
