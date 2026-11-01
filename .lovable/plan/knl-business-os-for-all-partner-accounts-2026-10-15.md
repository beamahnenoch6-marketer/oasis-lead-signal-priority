# KnL Business OS for all partner accounts

The partner dashboard becomes a guided business-building workspace in the yellow/black/white style from the reference image. It replaces the current lead charts for every partner. Admins keep their existing dashboard.

## Delivery in 4 stages (each stage ships working)

1. **Home + shell**
   - New sidebar: Home, Business Setup, AI Business Agent, Social Media, Marketing & Ads, Leads & Customers, Finance & Expenses, Products & Services, Orders & Delivery, Virtual Assistants, Reports & Insights, Settings.
   - Home screen as in the image: greeting, business type/location/status, next-step banner, onboarding progress (6 steps), quick stats (sales, new customers, products, leads from real records), connected channels (real connection status), recommended actions, 30-day roadmap ring, and a module strip.
2. **Guided onboarding ("Build My Business")**
   - 6 steps: business profile, budget and goals, product plan, registration and compliance (Ghana ORC/GRA guidance, documents checklist), channels, 30-day plan.
   - Saves automatically and can be resumed. Adapts to business stage (from scratch, WhatsApp seller, physical shop, established brand). Clothing & fashion first; other business types use a general template.
   - Generates a personalised 30-day plan of tasks with progress tracking.
3. **AI Business Agent**
   - Chat that knows the business profile, sales, stock and leads. It answers questions, drafts plans and documents, and can add tasks to the roadmap. It asks for approval before contacting anyone or spending money.
   - One ongoing conversation per business, saved in the database.
4. **Modules**
   - Finance & Expenses, Products & Services, Leads & Customers: reuse the business dashboard tabs already built.
   - Orders & Delivery: sales and storefront orders with status updates.
   - Social Media, Marketing & Ads: link to the existing content studio and channel connections; show connection health.
   - Reports & Insights: monthly sales, profit, top products and customers.
   - Virtual Assistants: activity log of AI actions and follow-up templates.
   - Plan limits (PlanGate) still apply to paid tools.

## Not included now
- Live Google Ads launching and Instagram/WhatsApp connections that are not already set up; these show "Not connected" with a connect button.
- Official business registration submission; KnL guides and tracks it only.

## Technical details
- New tables: `business_profiles` (one per partner: type, stage, location, budget, goals, onboarding step data JSON), `business_tasks` (30-day roadmap items), `agent_messages` (chat history). All scoped by `partner_id` with RLS using `current_partner_id()` and admin access via `has_role`; grants included.
- Server functions in `src/lib/business-os.functions.ts` using `requireSupabaseAuth` and `requireScope`.
- Agent: streaming server route with AI SDK through the Lovable AI Gateway (default model), tools for reading business data and adding tasks.
- Routes under `src/routes/_authenticated/os.*.tsx`; `/dashboard` redirects partners to the OS home. New layout tokens added to `src/styles.css` for both themes.
