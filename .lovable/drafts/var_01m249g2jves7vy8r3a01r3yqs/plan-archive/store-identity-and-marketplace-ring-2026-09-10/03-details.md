## Implementation details

- Add optional `business_type` and `font_style` store preferences as backward-compatible fields.
- Keep existing stores safe with defaults when these preferences are empty.
- Use real published store avatars and names in the ring, with a stable layout for small and large store counts.
- Keep existing search, deals, filters, store cards, sharing, music, and purchase/booking flows unchanged.
- Verify the marketplace at desktop and mobile sizes, including listing opening/closing and reduced-motion behavior.

The two new store preferences will become available when this draft is accepted, because they extend the shared live data model.
