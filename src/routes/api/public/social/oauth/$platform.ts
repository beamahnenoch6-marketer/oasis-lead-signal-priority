/**
 * OAuth callback the social platforms redirect back to.
 *
 * Public by necessity (the provider has no session), but every request is
 * bound to a single-use `state` row created by an authenticated user, so the
 * resulting page can only ever be attached to that user's account.
 */
import { createFileRoute } from "@tanstack/react-router";
import { OAUTH_MESSAGE } from "@/lib/social-oauth";

function page(platform: string, ok: boolean, detail: string, connected = 0) {
  const payload = JSON.stringify({
    type: OAUTH_MESSAGE,
    ok,
    platform,
    connected,
    error: ok ? undefined : detail,
  }).replace(/</g, "\\u003c");
  const safe = detail.replace(/[<>&]/g, "");
  return new Response(
    `<!doctype html><meta charset="utf-8"><title>${ok ? "Connected" : "Connection failed"}</title>
<body style="font-family:ui-sans-serif,system-ui;padding:32px;background:#0b0b0c;color:#e9e9ea">
<p>${ok ? "Account connected." : "Could not connect: " + safe}</p>
<p style="opacity:.6;font-size:13px">You can close this window.</p>
<script>
  try { window.opener && window.opener.postMessage(${payload}, "*"); } catch (e) {}
  setTimeout(function () { window.close(); }, ${ok ? 400 : 4000});
</script></body>`,
    { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

export const Route = createFileRoute("/api/public/social/oauth/$platform")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const platform = String(params['platform'] ?? "");
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const state = url.searchParams.get("state");
        const denied = url.searchParams.get("error_description") || url.searchParams.get("error");

        if (denied) return page(platform, false, denied);
        if (!code || !state) return page(platform, false, "Missing authorization code.");

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: stateRow } = await supabaseAdmin
          .from("social_oauth_states")
          .select("id, platform, partner_id, user_id, code_verifier, expires_at, consumed_at, redirect_uri")
          .eq("state", state)
          .maybeSingle();

        const row = stateRow as {
          id: string;
          platform: string;
          partner_id: string;
          user_id: string;
          code_verifier: string | null;
          expires_at: string;
          consumed_at: string | null;
          redirect_uri: string;
        } | null;

        if (!row || row.platform !== platform)
          return page(platform, false, "This authorization link is not valid.");
        if (row.consumed_at) return page(platform, false, "This authorization was already used.");
        if (new Date(row.expires_at).getTime() < Date.now())
          return page(platform, false, "The authorization expired — try again.");

        const { data: consumed, error: consumeError } = await supabaseAdmin
          .from("social_oauth_states")
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .update({ consumed_at: new Date().toISOString() } as any)
          .eq("id", row.id).is("consumed_at", null).select("id").maybeSingle();
        if (consumeError || !consumed) return page(platform, false, "This authorization was already used. Try connecting again.");

        try {
          const { providerConfig, exchangeCode, discoverAccounts } = await import(
            "@/lib/social-oauth.server"
          );
          const config = await providerConfig(platform);
          if (!config) return page(platform, false, "This platform is not configured.");

          const token = await exchangeCode(platform, config, code, row.code_verifier, row.redirect_uri);
          const accounts = await discoverAccounts(platform, token);

          for (const account of accounts) {
            const base = {
              partner_id: row.partner_id,
              platform,
              account_label: account.label,
              handle: account.handle,
              target_ref: account.targetRef,
              publish_mode: "engine",
              webhook_url: null,
              status: "connected",
              last_error: null,
              connected_via: "oauth",
              token_expires_at: account.expiresAt ?? null,
              created_by: row.user_id,
            };

            const { data: existing } = await supabaseAdmin
              .from("social_channels")
              .select("id")
              .eq("partner_id", row.partner_id)
              .eq("platform", platform)
              .eq("target_ref", account.targetRef)
              .maybeSingle();

            let channelId = (existing as { id?: string } | null)?.id ?? null;
            if (channelId) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const { error } = await supabaseAdmin.from("social_channels").update(base as any).eq("id", channelId);
              if (error) throw new Error("Could not save the connected account. Try again.");
            } else {
              const { data: inserted, error } = await supabaseAdmin
                .from("social_channels")
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                .insert(base as any)
                .select("id")
                .maybeSingle();
              channelId = (inserted as { id?: string } | null)?.id ?? null;
              if (error || !channelId) throw new Error("Could not save the connected account. Try again.");
            }

            if (channelId) {
              const { error } = await supabaseAdmin.from("social_channel_secrets").upsert(
                {
                  channel_id: channelId,
                  credentials: {
                    token: account.token,
                    refresh_token: account.refreshToken ?? null,
                    expires_at: account.expiresAt ?? null,
                  },
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                } as any,
                { onConflict: "channel_id" },
              );
              if (error) throw new Error("Could not save account authorization. Reconnect this account.");
            }

            // Mirror into the per-user credential store used by the publisher.
            const { saveUserSocialCredential } = await import(
              "@/lib/user-social-credentials.server"
            );
            await saveUserSocialCredential({
              userId: row.user_id,
              partnerId: row.partner_id,
              provider: platform,
              profileName: account.label,
              platformAccountId: account.targetRef,
              accessToken: account.token,
              refreshToken: account.refreshToken ?? null,
              expiresAt: account.expiresAt ?? null,
            });

          }

          return page(platform, true, "connected", accounts.length);
        } catch (error) {
          return page(
            platform,
            false,
            error instanceof Error ? error.message : "Unexpected error.",
          );
        }
      },
    },
  },
});
