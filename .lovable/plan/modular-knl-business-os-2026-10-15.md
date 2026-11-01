# Modular KnL Business OS

## Outcome
Each client gets one Business OS dashboard containing only the modules enabled for their account. A client who chose **no store** does not see My storefront, marketplace listing tools, store automation or store-specific dashboard panels. The existing black, yellow and white brand remains unchanged.

Clients can enable tools available to their account themselves. Enabling a store does not publish it: your store approval remains a separate requirement.

## Account experience

### Always available
- Home, Business Setup, account settings and a **Manage modules** section within Settings.
- Email verification opens Home immediately; completing Business Setup is not an access requirement.

### Business modules
- Products & Services, Leads & Customers, Finance & Expenses, Orders & Delivery, Reports & Insights.
- AI Business Agent, Virtual Assistants, Social Media, Marketing & Ads and Content Generation.
- Existing business tools stay enabled for existing clients unless account eligibility prevents access. Clients can turn optional modules off and back on from Settings.
- Manual products, offline sales and business orders do **not** require a KnL Mall store.
- Paid or restricted tools can only be enabled when the account qualifies; choosing a module cannot grant a plan upgrade or admin permission.

### KnL Mall store module
| Account state | Dashboard behaviour |
|---|---|
| Did not select a store | No storefront page, store automation, store shortcuts or store-specific recommendations. |
| Selects a store later | Submit the existing store request from Manage modules; show request status there, not a working storefront editor. |
| Store request pending or declined | Business dashboard remains available; store management stays unavailable. Declined requests use the existing reactivation/review process. |
| Approved store, module enabled | Show the simple storefront workspace and its listings, requests and automation. Publishing still follows existing approval and plan rules. |
| Approved store, module disabled | Hide and block dashboard store tools; preserve the store and history. Stop future store automation work. Disabling a dashboard module does not automatically unpublish an approved store. |

Plan & billing appears when a client actually has a subscription or store-plan relationship. Manage modules provides the appropriate option for clients who want to add one.

## What changes across the system
1. **Navigation and pages:** the sidebar, Home tiles, quick actions, recommendations and direct page links all use the same enabled-module rules. No flash of unavailable pages while account settings load.
2. **Real access control:** opening `/store`, changing `/os?m=...`, using an old link or calling an action directly cannot bypass disabled-module checks. Unavailable page visits return to Home with a clear message, never the old dashboard.
3. **Business data:** dashboard summaries include marketplace sources only when that module is enabled. Manual business records remain available independently. Historical financial records are preserved, with clear source labels where needed.
4. **Automation and AI:** scheduled jobs check eligibility again before generating or posting. The agent and roadmap do not recommend or execute disabled tools. Social accounts remain exclusive to their owner.
5. **Admin:** keep the existing admin dashboard. Add a compact module summary to client management showing enabled tools and store request status. Admin management does not grant clients access to admin tools or another account's connections.

## Technical architecture

### One catalogue, one resolver
- Add a browser-safe module catalogue: stable IDs, labels, destinations, dependencies, optional/essential status and existing plan-feature requirements.
- Add a server-side account module resolver that combines **account selection + verified permissions + existing plan eligibility + store approval/ownership**.
- Plan inclusion alone must never switch a store on. Store publication alone must never be treated as the approval source: an approved unpublished store can still be managed.
- Reuse current plan enforcement and account scoping rather than introducing a second billing or role system. Do not inherit the current fallback Engine plan as proof of eligibility for an account without a subscription.

### Durable configuration
- Store module preferences per business/partner in Lovable Cloud, with an additive migration, explicit grants and account-scoped access policies.
- Essential modules cannot be disabled. Reject unknown module IDs, unauthorized account targets and unavailable capabilities on the server.
- Store request and approval remain in the existing seller lifecycle. Do not copy approval status into a second competing field.
- Return a safe module summary to the client; resolve authorization independently on every protected operation.
- Module dependencies are explicit. Turning off a prerequisite must clearly identify affected modules; do not silently enable chargeable tools.

### Integration points
- `src/components/business/os-shell.tsx`: replace unconditional menu lists with the resolved module summary.
- `src/lib/business-os.ts` and `src/routes/_authenticated/os.tsx`: catalogue, module rendering, Home actions and recommendations.
- `src/lib/business-os.functions.ts` and `src/lib/business.functions.ts`: module-aware reads, actions and data aggregation.
- `src/lib/entitlements.server.ts`: compose module eligibility with existing plan checks, without conflating selection with subscription.
- Registration/provisioning, seller approval/reactivation, `/store`, billing, legacy redirects, content/social actions and store automation runners: consume the same rules.
- Keep protected operations behind the existing authenticated layout and authenticated server functions; do not add protected calls to public loaders.

## Safe existing-account migration
- Preview the account classification before applying the backfill.
- Preserve genuine approved/legacy owned stores and their working tools, including stores currently unpublished.
- Respect explicit no-store selections where there is no later approved store request. Pending, declined, conflicting or uncertain records must not gain automatic store access; flag conflicts for admin review.
- Preserve existing business records, generated content, connections, orders and subscriptions. No deletion or rewriting of historical transactions.
- Disable future runs for disabled modules without claiming an already submitted provider job can be cancelled. Recheck eligibility before publishing its result.
- Remove redundant access checks only after all entry points use the shared resolver; unrelated cleanup stays outside this work.

## Delivery sequence
1. **Foundation:** catalogue, resolver, persisted preferences, reviewed backfill and policy tests.
2. **Account lifecycle:** registration choice, client module controls, store request/approval/reactivation and subscription changes.
3. **Dashboard conversion:** sidebar, enabled pages, Home summaries, direct links and legacy redirects.
4. **Action enforcement:** business/content/social actions, agent tools and scheduled automation; compact admin module view.
5. **Verification:** automated permission tests and signed-in browser checks before reporting the system complete.

## Acceptance checks
- Verified client choosing no store lands on Home, sees no storefront entry points, and cannot open or call store tools directly.
- That same client can save and reopen a manual product, sale and expense without a store.
- Client enables an eligible optional module; it appears immediately, works, persists across sign-out/sign-in, and disappears when disabled.
- Unavailable paid tools cannot be enabled through a modified request; unknown IDs and another partner's ID are rejected.
- Pending/declined store accounts cannot manage or publish a store; approval/reactivation grants only the approved account access without creating a duplicate account.
- Approved unpublished stores remain manageable. Disabling store tools preserves data, stops future automation and blocks manual generation/repost.
- Home recommendations, AI actions, reports and old URLs respect the same module decisions.
- Admin tools continue working; partner accounts never receive admin-only pages or foreign social connections.
- Check desktop and phone layouts, browser errors and current build diagnostics. Paid AI generation and real social posting are separate authorized tests, not prerequisites for testing access control.

## Scope boundary
This replaces dashboard access and module-selection logic, not the brand, Studio production workflow, public shopping experience or billing prices. Existing live data stays intact. Implementation begins after approval of the plan.