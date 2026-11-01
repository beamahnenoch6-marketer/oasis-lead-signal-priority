# Admin dashboard redesign

## Goal
Rebuild `/admin` to closely match the supplied dashboard reference while keeping KnL’s real partner, billing, services, marketing, and publishing data and links.

## What will change
- Replace the current top-navigation admin shell with a dark, fixed left navigation rail and compact top account bar.
- Make the dashboard header, spacing, thin borders, pale teal accents, typography, and 2px corner treatment follow the reference.
- Add a five-step operations strip for Accounts, Projects, Files, Billing, and Sales / Publishing, linked to the existing admin areas.
- Rebuild the main workspace into the same three-column composition:
  - left: partner/store selector with search and account counts;
  - center: operational controls, current-account overview, status controls, and a recent activity table;
  - right: selected partner preview, key account details, and a clear continue action.
- Preserve the existing live totals, subscribers, invoices, service links, contact activity, and all current admin destinations.
- Keep the sidebar collapsible on smaller screens and stack the workspace cleanly for tablet and mobile without clipped text or horizontal page overflow.

## Technical details
- Refactor `src/routes/admin.tsx` into the shared responsive admin shell.
- Refactor `src/routes/admin.index.tsx` into the reference-matched dashboard using `listPartners()` data already loaded by the route.
- Add focused admin dashboard styles and semantic tokens in `src/styles.css`; no hardcoded visual colors in page code.
- Use existing design-system buttons and icons for all controls.
- Verify `/admin` at desktop, tablet, and mobile widths, including navigation, partner selection, links, overflow, console errors, and the latest build result.
