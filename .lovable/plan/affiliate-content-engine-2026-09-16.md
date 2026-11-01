# Affiliate Content Engine

A new module inside your engine that turns SaaS affiliate programs into daily social content across many accounts, with every click tracked back to the post that earned it.

## What the research changed about the plan

- **Programs worth promoting:** recurring 20–50% for 12 months with long cookies — HubSpot (30%, 180-day cookie), Webflow (50%), beehiiv (50%), ElevenLabs (22%), Pipedrive (20–30%), Semrush ($200/sale, 120-day). PartnerStack and Reditus let you self-apply with almost no gatekeeping; Impact is slower. Ghana is accepted; payouts arrive via PayPal, Wise or Payoneer.
- **Tracking is per-network, not UTM.** Each network uses its own tag (PartnerStack `sid`, Impact `subId1`, Awin `clickref`, ShareASale `afftrack`, CJ `sid`). If we use the wrong one, the commission still pays but we never learn which post caused it. So we build our own redirect layer that stamps the right tag per program.
- **What converts:** comparisons ("X vs Y"), honest tool round-ups, short demo video, Reddit and LinkedIn answers. Realistic first real commissions: weeks for paid/social-native, 3–6 months for organic compounding.
- **Account-safety rules we must code in, not just hope for:** Pinterest allows raw affiliate links (safest high-volume channel); TikTok forbids links/logos on API-posted video and requires the paid-promotion disclosure; Instagram is link-in-bio only; Reddit needs roughly 1 promo per 10 posts and no identical cross-posts; LinkedIn bans browser-automation tools; X now charges much more for link posts. Identical copy posted at the same minute across accounts is the single biggest ban trigger.

## What we build

**1. Programs library**
Store each affiliate program: network, destination URL, commission, cookie window, payout method, and its sub-ID parameter name. Seeded with the verified programs above so you can start immediately.

**2. Smart link layer (our own, on knlmall.knltechnologies.com)**
Every link becomes a short branded link on your own domain. On click it stamps the correct network tag with the exact post, platform and account that produced it, logs the click, then forwards. Also gives you a per-account "link in bio" page for Instagram and TikTok, where links in captions are not allowed.

**3. Content factory**
- Idea sourcing: RSS, Reddit and Product Hunt signals plus your own topic list.
- AI writes platform-native variants (never the same text twice across accounts), picks the format — comparison, round-up, tip, demo — and adds the required disclosure.
- Optional image and short video using the generation you already have.
- Every piece carries its own tracking link.

**4. Safe multi-account scheduler**
Builds a posting calendar across all your accounts with randomised spacing, per-platform daily caps below the official limits, account warm-up mode (mostly non-promo posts at first), and a rule engine that strips links where the platform forbids them and swaps in the bio link instead.

**5. Money dashboard**
Clicks, clicks per post and per account, then commissions imported from each network (CSV to start, API later) so you see earnings per post, per program, per platform, and your earnings-per-click.

**6. Approval switch**
Auto-post, or review a queue first — per account.

## Phases

1. Programs library, smart links, click tracking, bio pages.
2. Content factory with platform variants, disclosures and scheduling.
3. Multi-account safety rules, warm-up, caps and jitter.
4. Earnings import and the money dashboard.
5. Idea sourcing feeds and auto-refresh of what works.

## Technical notes

- New tables: `affiliate_programs`, `affiliate_links`, `affiliate_clicks`, `affiliate_conversions`, `content_campaigns`, extend `content` + `social_publications` with `link_id`; RLS scoped to the owning account, `service_role` for the redirect writer, anon read only on the public bio page view.
- Redirect route `src/routes/go.$slug.tsx` (server handler, 302, click row insert, bot filter via user-agent); bio page `src/routes/l.$handle.tsx`.
- Sub-ID encoding: `{linkId}-{platform}-{accountRef}-{contentId}` truncated to 255 chars, injected as the program's own parameter name.
- Publishing reuses existing `social_channels` + the automation engine webhook; a new `affiliate-scheduler.server.ts` picks due items, applies platform rules from a `platformRules` table of caps/link policy, then hands to the existing publisher.
- Generation reuses the awareness/marketing server functions, with a new brief builder for affiliate formats.
- Cron: the existing :05/:35 public endpoint gains an affiliate queue pass.
