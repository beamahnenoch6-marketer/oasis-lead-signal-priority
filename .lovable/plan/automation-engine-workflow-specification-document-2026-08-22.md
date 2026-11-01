# Automation Engine Workflow Specification (document)

Produce a single written specification document that describes exactly how the automation workflow must be built so it can consume the payload OASIS sends at intake and deliver each lead to the destination the customer configured in Setup.

The reference screenshot (Webhook → Code → AI Agent + Gemini → Code → Switch → 3 destination branches → HTTP Request) is used as the shape to follow; the document describes the upgraded version of that same layout.

## Where it goes

- `/mnt/documents/oasis-automation-workflow-spec.md` — downloadable artifact.
- A copy at `docs/automation-workflow.md` in the project so it stays with the code.

No application code changes.

## What the document contains

1. **Overview** — the round trip: OASIS captures a lead → POSTs to the intake webhook → workflow scores, routes, delivers → workflow calls back into OASIS at each stage so the dashboard's live flow animates.

2. **Inbound payload contract** — the exact JSON OASIS sends (`event: "lead.captured"`, `lead_id`, flat lead fields, `lead` object, and the `config` block with `thresholds`, `routing`, `messaging`, `sources`, `destinations`, `messaging_channels`, each destination carrying `provider`, `label`, `status`, `config`, `credentials`). Includes a full annotated sample payload.

3. **Node-by-node build**, mapped against the existing workflow:
   - Webhook (POST, respond immediately) — same as today.
   - Normalize (Code) — flatten the lead, pull `config` into workflow variables, guard for missing fields.
   - Callback: stage `scored` is only sent after the AI step; this node just validates.
   - AI Agent + Gemini chat model — prompt spec that returns strict JSON `{ score, reasoning[] }`, with the OASIS fallback scoring rules (business domain +22, company +10, phone +8, headcount tiers, intent keywords) given as the grading rubric so the model stays consistent.
   - Parse/Tier (Code) — apply `config.thresholds.tier1` / `tier2` from the payload instead of hardcoded numbers.
   - Switch (mode: Rules) — three outputs by tier, replacing hardcoded branches with tier values.
   - Destination branch per tier — instead of a fixed "Append row in sheet", the branch reads the destination the customer chose in `config.routing` for that tier, looks it up in `config.destinations`, and dispatches with that entry's `credentials`. Per-provider request recipes for Airtable, Google Sheets, HubSpot, Notion and generic Webhook/Custom CRM.
   - Messaging branch — optional follow-up send using `config.messaging` and `config.messaging_channels`.
   - HTTP Request callbacks — the three/four calls back to OASIS.

4. **Callback contract** — `POST {APP_URL}/api/public/engine/lead-status` with header `apikey: <project publishable key>`, body `{ lead_id, stage: scored|routed|delivered|error, score?, reasoning[]?, routed_to?, message? }`, plus what each stage updates in the dashboard.

5. **Provisioning webhook** — the `integration.connect` event OASIS sends when a Connect button is pressed, and how the workflow should acknowledge it (200 = online, non-200 = error badge in Setup).

6. **Error handling & testing** — error branch posting `stage: "error"`, retry guidance, idempotency on `lead_id`, and a curl snippet for testing the intake endpoint end to end.

## Technical notes

Field names and shapes are taken from the live code: `src/lib/engine.functions.ts` (`submitLead`, `connectIntegration`), `src/lib/engine.server.ts` (`buildEngineConfig`, `authorizeEngineCall`), `src/routes/api/public/engine/intake.ts`, `src/routes/api/public/engine/lead-status.ts`, and the scoring rubric in `src/lib/lead-scoring.ts`. The document names no automation vendor beyond what the customer needs; CRM brands are named normally.
