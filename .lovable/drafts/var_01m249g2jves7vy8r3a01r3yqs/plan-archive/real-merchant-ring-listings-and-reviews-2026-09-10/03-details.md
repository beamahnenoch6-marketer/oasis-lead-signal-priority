## Technical details

- Add an additive reviews table with merchant and optional listing links, rating validation, timestamps, publication state, explicit grants, public read policy for approved reviews, and administrator-only write policies.
- Extend public marketplace reads with only safe review fields and active listing previews; unpublished reviews remain inaccessible publicly.
- Add protected administrator functions with server-side role checks for all review management actions.
- Keep merchant navigation on the existing `/market/{handle}` page and include review summaries in the store’s structured search metadata.
- Stage the database change for application when this draft is accepted; the draft will not write test reviews into the shared live data.
- Verify the public ring and shop pages on desktop and mobile, plus administrator review validation and empty states.
