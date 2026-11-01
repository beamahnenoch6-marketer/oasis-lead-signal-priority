# Plan-tiered features across the KnL Engine

Today the three plans barely differ: only the sidebar hides a couple of links, and nothing on the server stops a lower plan from using a higher plan's capability. This makes each plan a real product tier — enforced in the backend, reflected in the UI, and sellable.

## Tier definitions

| Capability | Ignite (GHS 500) | Engine (GHS 1,000) | Enterprise (GHS 15,000) |
| --- | --- | --- | --- |
| Live leads + scoring | Yes | Yes | Yes |
| Capture page | 1 page | Unlimited | Unlimited |
| Content board | 8 items / month | 16 / month | Unlimited |
| Automated content generation | Manual drafts only | Yes | Yes |
| Routing rules | No | Yes | Yes |
| Automations / destinations | No | 3 destinations | Unlimited |
| Mall storefront | 5 listings | 25 listings | Unlimited |
| Integrations (CRM, messaging) | 1 | 5 | Unlimited |
| Team seats (engine logins) | 1 | 5 | Unlimited |
| Service requests from inside the engine | Yes | Yes | Yes + priority |
| Analytics history | 30 days | 12 months | Full |

Admins and the internal KnL account always get everything.

## What gets built

**1. One source of truth for entitlements**
Extend `src/lib/plans.ts` with a per-plan entitlement record: the feature list it already has, plus numeric limits (content items per month, destinations, listings, integrations, seats, history days). Add helpers `entitlementsFor(plan, internal)` and `limitFor(plan, key)`.

**2. Server-side enforcement (the important part)**
A new `src/lib/entitlements.server.ts` helper resolves the caller's partner plan and throws a typed `PlanLimitError` ("Your Ignite plan allows 5 listings — upgrade to add more"). Wire it into the create/update paths that consume quota:
- content creation and the automated-generation dispatch
- destinations / automation writes
- integrations connect
- mall listing create + publish
- engine access invites (seats)
- routing rule writes (Engine+ only)

Monthly counters are computed from existing rows (created_at within the current month) — no new counter table.

**3. Route guards**
The `_authenticated` routes for routing, automations and content already exist; add a shared `PlanGate` component that renders a locked-state panel with the plan needed and an upgrade button instead of the feature, using the workspace entitlements already loaded by `getMyWorkspace`.

**4. UI surfacing**
- Sidebar: keep hiding out-of-plan modules, but show locked items greyed with a small lock instead of vanishing, so users can see what an upgrade buys.
- Billing page: a comparison table of the three tiers with the current plan marked, per-feature ticks and limits, and usage meters ("Content: 6 / 8 this month").
- Inline usage meters on the content board, store dashboard and automations page.
- Friendly upgrade dialog triggered by any `PlanLimitError`.

**5. Plan changes**
`changePlan` already exists. Add downgrade safety: if the new plan's limits are exceeded by current usage, return the conflicts so the UI can warn ("You have 12 listings; Ignite allows 5 — the oldest will be hidden") and hide (not delete) the overflow on confirm.

## Technical notes

- No migration required: limits are derived from existing tables plus `partners.plan`. Only if we later want per-partner overrides would a `plan_overrides` jsonb column on `partners` be added — included in this plan as an optional single column so KnL can grant exceptions.
- Enforcement lives in server functions that already run `requireSupabaseAuth` + `requireScope`, so it inherits the tenant isolation fixed earlier.
- `getMyWorkspace` returns entitlements + current usage in one payload so the UI never has to guess.

## Out of scope

Automatic card billing / payment gateway (payments stay manual declarations for now) and proration on mid-month plan changes.
