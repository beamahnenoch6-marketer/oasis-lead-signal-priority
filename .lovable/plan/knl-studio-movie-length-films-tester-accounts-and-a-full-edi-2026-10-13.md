# KNL Studio: movie-length films, tester accounts and a full editor

## What you get
1. **Films up to 20 minutes**: projects are organised as Film → Chapters → Scenes → Shots (up to about 150 shots of 8 seconds each).
2. **Invite-only tester accounts**: you invite people by email. They set up their own account and use only Studio.
3. **Testers bring their own AI keys**: each tester adds their own keys in Studio Settings, so your credits are never used.
4. **A proper editor**: cut, split, trim, reorder, transitions, titles, audio mixing, colour and speed.

The existing Script → Frames → Video approval steps stay. So do natural on-camera dialogue (no voice-over) and the rule that the story follows the user's real people and setting.

## 1. Movie-length story planning
- New "Film" setup: logline, target length (1–20 min), genre/tone, main cast.
- The AI writes the **outline first**: chapters with a summary and how each continues from the last. You approve it.
- Each chapter then expands into scenes and shots, one chapter at a time, using the same character bible, visual bible and the previous chapter's ending as continuity.
- Approval works per chapter for script and frames, so a 20-minute film can be built in pieces.
- **Render queue**: shots render one at a time in story order. You can pause, resume and retry failed shots. Each shot opens on its approved frame.
- A cost estimate (shot count × price) shows before anything is rendered.
- **Projects are saved to your account in the cloud**, not just in the browser, so long films survive refreshes and other devices. The Library moves to the cloud too.

## 2. Invite-only tester access
- New admin tab **Content → Studio testers**: invite by email, see status (invited / active / suspended), suspend or remove access.
- The invited person receives an email link, sets a password, and lands in Studio only. They get no access to the admin, stores or shop desk.
- Each tester sees only their own projects, frames, clips and keys. Admins keep full access.

## 3. Bring your own AI keys (Studio → Settings → Integrations)
- Providers to start with: **Google Gemini** (story text, frames and Veo video) and **OpenAI** (story text and frames).
- Each key has: save, a "Test connection" button, a masked display (last 4 characters), and remove.
- Keys are encrypted on the server and never sent back to the browser.
- Testers' generations always use their own key. If no key is saved, generation buttons explain what to add. Your account keeps using KnL's built-in AI.
- A usage log per tester: counts of plans, frames and clips, and any failures.

## 4. Editor upgrade
- **Multi-track timeline**: Video, Dialogue (from clips), Music, Sound effects, Text. Zoom, snapping, playhead, keyboard shortcuts (space, S split, Delete, Ctrl+Z/Y undo/redo).
- **Clip tools**: cut, split at playhead, trim handles, drag to reorder, duplicate, ripple delete.
- **Transitions**: cut, fade, cross-dissolve, dip to black, wipe, with an adjustable length.
- **Text**: titles, lower thirds and captions, with font, size, colour, position and fade in/out.
- **Audio mixing**: volume per clip and per track, fade in/out, mute/solo, music ducking under dialogue, uploading your own music/sound effects.
- **Colour & speed**: brightness, contrast, saturation, warmth, presets (Warm, Cool, Film, B&W), speed from 0.25× to 4×.
- **Export**: merges in the browser chapter by chapter, then into one full film MP4, with a progress bar. Long films take time to export.

## Limits to know
- Rendering 20 minutes means about 150 paid video clips. Testers pay through their own keys, and your own films use workspace credits.
- Export runs on the user's computer, so very long films need a desktop browser and patience.

## Technical details
- **Tables** (RLS by owner, admin read-all): `studio_members` (user_id, status, invited_by), `studio_invites` (email, token hash, expires_at), `studio_projects` (owner, title, target_minutes, plan jsonb, timeline jsonb, updated_at), `studio_provider_keys` (owner, provider, ciphertext, last4; service_role only, no client grants), `studio_usage` (owner, kind, provider, status).
- **Access**: replace `assertAdmin` in `studio.functions.ts` with `assertStudioAccess` (admin role or active member). The `/studio` gate checks the same. Add an `invite` sign-up path to `/auth` that accepts only a valid invite token.
- **Key encryption**: AES-GCM with a generated server secret `STUDIO_KEY_SECRET`. Decrypt only inside server handlers.
- **Provider router** `studio-providers.server.ts`: admin → Lovable AI Gateway (existing models); tester → Gemini API (text, image, Veo long-running jobs) or OpenAI (Responses text, image). Same prompt builders. Terminal 402/403 pause that user's queue.
- **Planning**: `generateFilmOutline` → `generateChapter(chapterIndex)`; continuity summary of the previous chapter is passed forward.
- **Queue state** is saved in the project so pause/resume works across sessions. The client drives sequential polling.
- **Editor**: timeline model in `studio-timeline.ts` (tracks, clips, transitions, effects), canvas preview with WebAudio mixing, export via `ffmpeg.wasm` loaded lazily and client-only.
- Existing browser-local projects get a one-click "Move to cloud" import.
- Admin route `admin.studio-testers.tsx` is added under the Content section tabs.
- Build order: cloud projects and access → keys/provider router → film outline/chapters/queue → editor.
