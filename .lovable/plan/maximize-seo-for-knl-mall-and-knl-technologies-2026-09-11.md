# Maximize SEO for KnL Mall and KnL Technologies

## Goal
Make public marketplace, merchant, product, service, and KnL Technologies pages easy for search engines to discover, understand, and present accurately, without changing private application pages.

## Build
- Give every active marketplace product and service a dedicated, crawlable page with a stable URL, unique title and description, canonical URL, social preview data, visible seller context, and a clear enquiry or booking action.
- Add accurate Product or Service structured data to each listing page, including price, currency, availability, seller, images, and review information only when the saved data supports it.
- Keep existing shared `?item=` links working, but route new store cards and share actions to dedicated listing pages.
- Strengthen merchant pages with semantic item links, breadcrumbs, and Store/ItemList metadata.
- Expand the dynamic sitemap to include every published merchant and active listing, using only authoritative saved update dates where available.
- Improve homepage marketplace metadata and visible search context for products, services, locations, and sellers while preserving the current ring-first design.
- Review all public content pages for unique metadata, canonical links, crawler directives, heading hierarchy, and internal discoverability. Keep account, admin, auth, and API pages excluded.

## Technical details
- Use TanStack file routes and route `head()` metadata; no duplicate root canonicals.
- Use the current public site origin and server-side public marketplace reads.
- Product/service social images are added only when a real absolute listing image is available.
- Product and Service JSON-LD will reflect saved listing facts only; no invented ratings, guarantees, identifiers, or availability.
- Preserve the existing marketplace appearance, seller themes, filters, and purchase/booking flow.

## Verification
- Verify representative marketplace, merchant, product, and service URLs render server-visible metadata and structured data.
- Check desktop and mobile navigation into and out of listing pages.
- Confirm the sitemap serves valid XML with merchant and listing URLs.
- Confirm the current build and SEO foundation checks pass, then mark only fully addressed findings as fixed.
