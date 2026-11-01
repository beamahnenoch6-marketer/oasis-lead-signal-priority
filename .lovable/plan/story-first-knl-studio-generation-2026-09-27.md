# Story-first KNL Studio generation

## Goal
Turn Studio into a gated production workflow so every shot follows one continuous story, characters remain visually consistent across camera angles and scenes, and no paid image or video generation starts before approval.

## Workflow
1. **Story idea → written production plan**
   - Generate a structured three-scene story treatment from the user's idea.
   - Each scene includes its narrative purpose, action, location, continuity from the previous scene, three camera views, and a voice-over line for every shot.
   - Create a reusable character bible covering appearance, clothing, age range, distinguishing features and visual style.
   - Keep the written plan editable.

2. **Approve the script**
   - Add clear Draft, Approved and Changes requested states.
   - Require explicit approval before generating any frames.
   - Editing an approved plan returns it to Draft so outdated frames cannot be generated accidentally.

3. **Generate and approve reference frames**
   - Generate one still image for every approved shot using the same character bible, scene continuity and shot-specific camera view.
   - Show progress and failures per frame, with individual retry controls.
   - Let the user replace any generated frame by uploading their own image.
   - Treat uploaded replacements exactly like generated frames and allow each frame to be approved individually.

4. **Generate the videos**
   - Enable video generation only after the relevant frame and voice-over text are approved.
   - Use the approved frame as that shot's opening reference image.
   - Send the full character bible, previous-scene continuity, shot action, camera direction, approved voice-over and music settings into every render.
   - Render sequentially rather than in parallel, preserving story order and reducing continuity drift.

5. **Studio presentation and persistence**
   - Add a visible production-step bar: Script → Frames → Video → Edit.
   - Update storyboard cards to show script, frame and video approval status.
   - Preserve plans, approved voice-over, generated/replaced frames, approvals, render jobs and clips in the existing saved Studio project.
   - Keep the existing wireframe overlay, three-shot timeline, editor, renders, analytics and settings pages.

## Technical details
- Add authenticated admin server functions for structured story planning and frame generation.
- Use the Lovable AI Gateway text model for the story/voice-over plan and image generation for shot frames.
- Extend the existing video function to accept the approved frame plus character and continuity instructions.
- Store generated frames with the existing marketing media storage flow; browser-uploaded replacements remain in the saved project unless later cloud persistence is requested.
- Apply the existing bounded error handling: terminal credit/access errors stop the stage; transient rate/service failures do not immediately retry.
- Validate the updated flow at desktop and phone widths and confirm the app builds cleanly.

## Acceptance checks
- Entering an idea creates text only; it does not immediately render video.
- Frames cannot generate before script approval.
- Every shot has an editable camera view and voice-over line.
- Every generated frame uses one shared character bible and explicit previous-shot continuity.
- A generated frame can be replaced by an uploaded image and approved.
- Video cannot render before frame approval and uses that exact approved frame.
- Scene 2 explicitly continues Scene 1, and Scene 3 explicitly continues Scene 2.
