# Selectable image brief controls

## Goal
Let each store switch the custom image brief off to restore the original premium product design, or keep it on and choose exactly which details are included.

## Changes
- Add one **Use custom image brief** switch per store.
- Add individual include switches for **scene**, **people**, **headline**, **offer/price**, **call to action**, and **custom prompt**.
- Keep each saved value intact when its switch is off, so it can be turned back on without retyping.
- When the master switch is off, generate with the original premium product-image direction and ignore every custom brief field.
- When the master switch is on, send only the individually selected details into image generation.
- Preserve product accuracy and continue excluding customer-order/checkout scenes by default.

## Technical details
- Add boolean settings to the store automation record with safe defaults.
- Validate and save the switches through the existing authenticated store automation controls.
- Disable inactive form fields visually while preserving their values.
- Verify saving/reloading and both generation modes on desktop and mobile.
