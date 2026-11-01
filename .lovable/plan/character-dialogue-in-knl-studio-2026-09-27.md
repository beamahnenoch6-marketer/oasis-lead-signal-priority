# Character dialogue in KNL Studio

## What will change
- Replace voice-over terminology and controls with on-screen character dialogue.
- Generate short, natural lines that fit each scene and sound conversational rather than promotional or narrated.
- Send each approved line to video generation as dialogue spoken by the visible character, with natural facial expression, mouth movement, timing, and lip synchronization.
- Keep ambient sound and optional background music beneath the character without overpowering speech.
- Update saved projects safely so existing lines continue to work as character dialogue.

## Workflow
1. The story plan names the speaking character and writes their dialogue before frames are generated.
2. The user reviews or edits each character line.
3. Approved frames visually stage the character so their face and mouth can be seen while speaking.
4. Video rendering uses the approved frame, action, character identity, and exact dialogue line.

## Technical details
- Preserve the current Script → Frames → Video approval gates and existing saved-project shape.
- Reinterpret the existing per-shot line field as dialogue to avoid breaking saved work.
- Rename the render input from voice-over to dialogue and strengthen the generation prompt against narration, off-screen speech, captions, and mismatched lip movement.
- Update Studio settings, status text, editor labels, and validation messages to match the dialogue workflow.
