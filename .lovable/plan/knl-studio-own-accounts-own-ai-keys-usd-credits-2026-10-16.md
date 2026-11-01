# KNL Studio: own accounts, own AI keys, USD credits

## What Studio users get

1. **My account page in Studio** (new "Account" tab)
   - Name, email (read-only), change password, sign out.
   - Credit balance in USD credits, purchase history, recent usage.
2. **Own AI keys, grouped by job**
   - Writing (scripts & story plans): Gemini, OpenAI, Anthropic Claude
   - Images (story frames): Gemini, OpenAI, Stability AI, Flux (via fal.ai), Ideogram
   - Video (clips): Gemini Veo, Runway, Luma, Kling
   - For each job the user picks which service to use: one of their own keys, or **KnL AI (uses credits)**.
   - Keys are checked when saved, stored encrypted, and only the last 4 characters are ever shown.
3. **Buy credits from KnL in USD**
   - Pay online by card through your Paystack account (in USD), or pay by transfer and enter a reference that you confirm in admin.
   - Using their own keys costs no credits. Only KnL AI uses credits.
   - Each Studio user has their own wallet, separate from the GHS business credits.

## Proposed prices (please confirm or change)

Packs (1 credit = about $0.02):
- 500 credits for $10
- 1,500 credits for $25
- 4,000 credits for $60

Cost per action on KnL AI, with my estimate of what each one costs KnL:
- Story plan or script: 4 credits ($0.08). Costs KnL roughly $0.01 to $0.03.
- Story frame image: 6 credits ($0.12). Costs KnL roughly $0.04.
- Video clip, up to 8 seconds: 120 credits ($2.40). Costs KnL roughly $1.00 to $1.60.

That works out to roughly a 50 to 200% margin. These are estimates, so I'll check them against real usage after launch. If something fails, the user gets the credits back.

## Admin
- **Studio testers** page gains each person's credit balance, a USD sales total and an "Add / remove credits" action.
- Manual USD payments appear in the same page as "Waiting to confirm".

## Things to check
- Paystack only charges in USD if USD is switched on in your Paystack account. If it isn't, online card payment will show an error, but manual payment still works.
- Kling and Runway keys need the user's own paid accounts with those services. I can't test them without real keys.

## Technical details
- New tables: `studio_wallets` (user_id, balance), `studio_credit_ledger`, `studio_credit_purchases` (USD, method paystack|manual, status). Security-definer spend/add/complete functions, owner-read RLS, admin via service role. Paystack reference prefix `sc_` handled by the existing webhook.
- `studio_provider_keys.provider` is extended to: anthropic, stability, fal, ideogram, runway, luma, kling (Kling stores access key + secret and signs a JWT per request). New `studio_preferences` (user_id, text_provider, image_provider, video_provider).
- `studio-providers.server.ts`: `resolveStudioAI` returns a per-job route. New adapters: Anthropic messages, Stability v2beta, fal flux, Ideogram v3, Runway image_to_video + poll, Luma dream-machine + poll, Kling image2video + poll. A "knl" route uses the Lovable AI Gateway and charges the Studio wallet before the call and refunds it on failure.
- Prices live in one `src/lib/studio-credits.ts`, shared by the interface and the server.
- Work will be built in this order: wallet + purchase + account page, then key categories and per-job selection, then the new provider adapters.
