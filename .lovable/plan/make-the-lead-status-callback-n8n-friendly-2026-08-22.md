# Make the lead-status callback n8n-friendly

The pipeline callback endpoint `/api/public/engine/lead-status` currently rejects anything that doesn't present the exact backend anon key, has no CORS headers, no OPTIONS handler, and rejects payloads whose fields don't match a strict schema (returning a generic "Invalid payload"). That makes it awkward to call from the automation engine. This updates that single route.

Note: this project has no Supabase Edge Functions — the endpoint is a TanStack server route only, so all changes land in the app route file (nothing to deploy separately).

## What changes

**1. CORS and preflight**
- Shared CORS headers: `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: POST, OPTIONS`, `Access-Control-Allow-Headers: apikey, x-api-key, authorization, content-type`, plus a preflight cache max-age.
- New `OPTIONS` handler returning 200 with those headers.
- Every response — success, 400, 401, 500 — carries the CORS headers.

**2. Authentication (no user session)**
- Accept the key from `apikey`, `x-api-key`, or `Authorization: Bearer ...`.
- Compare against the project publishable key (`sb_publishable_ior-...`), the `PUBLIC_API_KEY` environment variable if set, and the existing backend anon key — any match passes. Comparison is constant-time.
- No `auth.uid()` / JWT session requirement; this stays a server-to-server endpoint.
- On failure: 401 `{ "error": "Unauthorized" }` with CORS headers.

**3. Payload handling**
- Body: `{ lead_id, stage, score, reasoning }`.
- Missing/blank `lead_id` → 400 `{ "error": "lead_id is required" }`.
- `stage` accepted as `scored | routed | delivered | error`; unknown values fall back to `scored` rather than rejecting the call.
- `score` coerced to an integer and clamped 0–100; it also refreshes the lead's tier.
- `reasoning` accepted as an array of strings **or** a single string (wrapped into an array) or newline-separated text.
- `routed_to` and `message` stay supported as today.
- Only fields actually present are written, so a scoring callback never blanks routing data.
- Unknown lead id → 404 `{ "error": "lead not found" }` with CORS headers.

**4. Response**
- 200 `{ "ok": true, "lead_id": "...", "stage": "..." }`.
- The pipeline event log entry continues to be written, so the dashboard's live flow keeps animating.

## Technical notes

- File touched: `src/routes/api/public/engine/lead-status.ts`.
- A small `authorizePublicEngineCall(request)` helper is added to `src/lib/engine.server.ts` next to the existing `authorizeEngineCall`; the stricter existing helper stays in place for `/api/public/engine/intake` so that route's behaviour is unchanged.
- No database or schema changes.

## Verification

Curl the endpoint with the publishable key in `apikey`: an OPTIONS preflight returns 200 with the CORS headers, a POST with a real `lead_id` returns `{ ok: true, ... }` and the lead row shows the new stage/score/reasoning, a POST without `lead_id` returns the 400 message, and a POST with a wrong key returns 401.
