# Marketplace Income: Amazon, eBay, Shopify & Gumtree

Goal: turn the existing affiliate engine into a real income stream by plugging in the big marketplaces, and use the social automation you already have to drive traffic to those links.

## What the research says (how people actually earn)

- **Amazon Associates** — 1–10% commission by category, 24-hour cookie. You must make 3 qualifying sales within 180 days of joining or the account closes. Money comes from product round-ups, "best of" lists and review content — volume game.
- **eBay Partner Network** — 1–4% per sale, 24-hour cookie, supports deep links to any listing. Works best with deal/price content and niche collectibles.
- **Shopify Affiliate** — not a percentage: a flat bounty (~$150) per new merchant you refer, 30-day cookie. High value per conversion; fits "start your own store" content aimed at your business audience.
- **Gumtree** — no affiliate program exists. People make money there by *selling* (their own or clients' products) and by flipping. For us it's a listing/traffic channel, not a commission channel.
- **The pattern that works:** pick a niche, publish helpful comparison/round-up content consistently, every piece carries a tracked link, and social posting drives the clicks. Commissions compound over weeks-to-months, not days.

## What we build

**1. Add the programs to the affiliate console (quick win)**
- New one-click presets in the Easy Programs list: eBay Partner Network (sub-id `customid`), Shopify (Impact referral link), plus Amazon which already exists.
- Each preset shows where to sign up and what link to paste — you paste your own affiliate link once and the system creates the branded `/go/...` tracking link automatically.

**2. Product round-up content template**
- A new content format in the content factory: "Top 5 [niche] picks" / "X vs Y" that takes 2–5 products, writes platform-native posts with disclosure, and attaches one tracked link per product.
- Works for Amazon and eBay products; you paste the product links, AI writes the post.

**3. Shopify referral campaign**
- A ready-made campaign angle targeting your existing audience of Ghanaian businesses: "start your own online store" posts and email (via the new Brevo email marketing) carrying your Shopify referral link.

**4. Gumtree as a selling channel**
- Not affiliate: a simple listing tracker in the affiliate console where you record items you (or clients) list on Gumtree, with the listing URL and status, so it sits next to your other income channels. Optional: generate the listing text with AI.

**5. Traffic loop (already 80% built)**
- The existing scheduler posts the round-ups to connected social pages with safe spacing; bio pages (`/l/handle`) hold the links for Instagram/TikTok; the money dashboard shows clicks and earnings per link, platform and post.

**6. Earnings tracking**
- Amazon/eBay/Shopify pay out on their own dashboards; you import their CSV reports into the existing conversions importer so the dashboard shows real earnings per post.

## Phases

1. eBay + Shopify presets in Easy Programs, signup guide text. (You then join the programs and paste your links.)
2. Product round-up content template with per-product tracked links.
3. Shopify referral campaign + email angle.
4. Gumtree listing tracker.
5. Review results on the money dashboard, double down on what converts.

## What you need to do outside the system

- Join Amazon Associates, eBay Partner Network and the Shopify affiliate program (free, links provided in the console).
- Paste your affiliate links into the console once each.

## Technical notes

- Extend `src/lib/affiliate-easy.ts` with the new presets (network + sub-id param per program); no schema change needed — `affiliate_programs`, `affiliate_links`, `/go/$slug` and the importer already handle this.
- Round-up template: new brief builder in the content factory reusing the existing generation server functions; posts get `link_id` like current affiliate content.
- Gumtree tracker: small table `gumtree_listings` (title, url, status, price) scoped to admin, shown as a tab in the affiliate console.
- No new paid services; generation uses existing credits.
