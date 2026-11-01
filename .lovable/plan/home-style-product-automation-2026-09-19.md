# Home & Style Product Automation

## Goal
Create a separate admin-controlled automation area for KnL Home & Style. It will work through every active product one at a time, use that product's real photo and verified details, and prepare a professional sales campaign for review.

## Admin experience
- Add a dedicated **Home & Style Automation** page in KnL Admin, separate from the general Marketing and Awareness sections.
- Show clear counters for eligible products, completed products, waiting products, failed products, and the next product in line.
- Add controls for on/off status, schedule, writing style, target platform, optional standing instructions, and whether flyers are generated.
- Provide **Generate next product now**, pause/resume, retry, skip, reset cycle, and open-review actions.
- Show a product-by-product history with its photo, text/flyer readiness, errors, timestamps, and review status.

## Product-by-product workflow
- Queue every active Home & Style product, including products added later.
- Process exactly one product per run in a stable order.
- Deduplicate by product and catalogue revision so repeated schedule checks never regenerate completed work.
- When the catalogue has been fully covered, remain idle until the admin resets the cycle or a product is new/changed.
- Generate text from only verified product facts: name, description, category, brand, exact GHS and approximate USD price, stock state, free gift, and direct product link.
- Generate a polished flyer from that product's own image, retaining the product accurately and showing exact price, gift, and CTA.
- Save every result as a review draft; never auto-publish from this system.
- Keep video manual. Each completed product draft has a **Generate video** action that uses its own product photo and the established premium product-video workflow.

## Safe automation
- Add dedicated settings, queue, and lock records with admin-only access and explicit database permissions.
- Use a single-flight lease so overlapping schedule calls cannot process the same product.
- Limit every invocation to one product and record completion before another can run.
- Persist paused/failed states for AI credit, policy, rate-limit, and content-refusal errors; surface the exact safe reason in admin.
- Reuse the existing authenticated schedule endpoint, extending it to run this independent queue after the existing awareness checks.

## Technical details
- Add Home & Style automation client types, authenticated server functions, and a server-only worker.
- Reuse the existing marketing account, content drafts, social review/publish controls, product image flyer generator, and manual video job polling.
- Mark generated drafts with product and automation identifiers so the new page can filter them without mixing them into unrelated runs.
- Update the admin navigation and add complete page metadata.
- Remove Home & Style focus choices from the general Awareness Engine so the two systems have distinct responsibilities.
- Verify permissions, build status, desktop/mobile layouts, one-product progression, deduplication, draft review, and manual video controls.
