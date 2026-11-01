# Budget-conscious platform cleanup

## Goal
Deliver a smaller, easier-to-maintain first version before changing the platform’s appearance. Keep the current pages, behaviour, stores, products and saved work intact.

## First pass
1. **Remove confirmed unused code.** Check imports and indirect references before deleting replaced shopping widgets or unused helpers. Keep the merchant orbit and its styling: it was previously requested and must not be treated as disposable just because it is currently disconnected.
2. **Consolidate genuine duplication.** The marketplace, Home & Style and wholesale functions contain the same public-read connection setup. Replace those copies with one server-only helper, preserving permissions, queries and returned data.
3. **Finish the catalogue cleanup.** Checkout still fetches the spreadsheet even though listing and product details now use the imported managed catalogue. Confirm the imported product IDs exist, then make checkout use that same catalogue and remove the obsolete runtime sheet reader. Do not delete products or change prices.
4. **Verify before finishing.** Compare the homepage, Home & Style listing/detail, cart, wholesale page, registration and signed-in admin/Studio entry screens before and after. Run existing relevant tests if available and check for new errors. Do not submit real orders, publish social posts or run paid generation.

## Boundaries
- No visual redesign in this pass; preserve the existing design and navigation.
- No deletion of accounts, orders, media, saved stories, database tables or migration history.
- Keep Marketing, Awareness, Affiliate, Store automation and Home & Style automation separate: similar names do not make them duplicates.
- Preserve sign-in, admin approval, tenant isolation, plans, checkout, social connections and Script → Frames → Video approvals.
- Leave generated integrations, live callbacks, old-link redirects and legal pages intact.
- Remove dependencies only when their absence from all usage is proven. Avoid package churn and a broad rewrite to conserve credits.

## Technical approach
- Produce a short removal manifest with references proving each candidate is unused.
- Preserve public interfaces and keep shared helpers behind server-only boundaries; never broaden access or move secrets into browser code.
- Inspect pricing duplication but consolidate only byte-equivalent formatting; no exchange-rate or display changes.
- Record shared-module decisions in `AGENTS.md` and mark verified work in `roadmap.md`.

## Completion
A verified first cleanup pass plus a concise list of anything deliberately retained or requiring a separate decision. This is not a claim that every duplication in the platform can be removed in one small-budget session.