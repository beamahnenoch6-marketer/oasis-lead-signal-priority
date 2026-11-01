import { createFileRoute } from "@tanstack/react-router";

/**
 * Public read endpoint for reel videos uploaded by the admin.
 *
 * Videos live in a private `reels` bucket; this stable link streams them
 * (no signed-URL expiry) so the public /reels page can play them.
 */
export const Route = createFileRoute("/api/public/reel-video/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = decodeURIComponent((params as { _splat?: string })._splat ?? "");
        if (!path || path.includes("..")) return new Response("Not found", { status: 404 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("reels").download(path);
        if (error || !data) return new Response("Not found", { status: 404 });

        return new Response(await data.arrayBuffer(), {
          headers: {
            "content-type": data.type || "video/mp4",
            "cache-control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
