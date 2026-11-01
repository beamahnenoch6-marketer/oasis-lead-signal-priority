# SEO-rich copy + Creative Direction for all marketing generation

## What you get
1. **SEO-rich text everywhere** — every generated post (Marketing, Awareness autopilot, Affiliate autopilot, Home & Style automation, manual composer) is written around a primary keyword and related keywords, with a keyword-led first line, location terms (e.g. Accra, Ghana) and a clean, rich tag set:
   - hashtags split into brand, product/niche, and local tags
   - platform-sized tag counts (Instagram 8–12, TikTok 4–6, LinkedIn 3–5, X 1–2)
   - an "alt text" line for the image and a short SEO title/keywords saved with each post (shown in the post preview, used when publishing where platforms support it)
2. **Creative Direction panel** (new section on the admin Marketing page) that controls the look of everything generated:
   - Brand colours (primary, accent, background), font feel, logo/wordmark text
   - Visual style, mood, lighting, camera/composition, layout template (KnL poster, clean card, flyer, lifestyle photo, custom)
   - Must-include and never-include lists, text-on-image rules, CTA wording, price-badge style
   - **Reference images: Start, Middle, End** — upload one image for each slot
   - **Rich prompt builder**: structured fields (subject, scene, action, camera move, ending, audio for video) plus a free "extra direction" box, with a live preview of the final prompt
   - Toggle per engine: Marketing / Awareness autopilot / Affiliate autopilot / Home & Style / Custom video — each can use the shared direction or override it
3. **How references are used**
   - Images: Start/Middle/End references are sent together as style + composition references (Start = layout/brand, Middle = subject/product, End = CTA/finish look).
   - Video: Start image becomes the opening frame; the prompt describes the move through the Middle reference and ends on the End reference's framing. The custom video tool gets the same three slots.

## Technical details
- New table `creative_direction` (one row per workspace + optional per-engine overrides as JSON), with GRANTs + RLS (owner/admin only). Reference images stored in the existing `marketing-media` bucket.
- New `src/lib/creative.server.ts`: `loadCreativeDirection(partnerId, engine)`, `buildImagePrompt()`, `buildVideoPrompt()`, `seoBlock()`.
- Central hooks so every path inherits it without duplicated logic:
  - `writeSocialPost()` in `social.server.ts`: add SEO rules to the system prompt and SEO fields (primary keyword, secondary keywords, location) to the brief; return body + `seo` (title, keywords, alt text, tag groups).
  - `generatePromoImage()` / `startPromoVideo()` in `marketing.server.ts`: accept a direction object; merge the three references (video: start frame inline, middle/end described + attached where supported).
  - Callers updated: `marketing.functions.ts`, `awareness.server.ts`, `affiliate-engine.server.ts`, `home-style-automation.server.ts`, `social.functions.ts`.
- Post tables get an optional `seo jsonb` column for title/keywords/alt text.
- UI: new `creative-direction.tsx` component on `/admin/marketing`, plus 3-slot reference picker added to the custom video section.
