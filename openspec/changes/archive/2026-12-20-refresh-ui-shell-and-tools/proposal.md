## Why

The current header puts every tool link inline, so it already wraps on small screens and will not scale as more tools ship. The home page and tool pages rely on default system typography, repeated trust copy, and inconsistent control/feedback patterns that make the app feel busier and less cohesive than its local-only promise. This change refreshes the shell and shared UI foundations into a calm, scalable hub while keeping every tool's behavior unchanged.

## What Changes

- Replace the inline header nav and duplicate "Início" link with the brand as the single home link plus a disclosure menu (`Menu` + chevron) that lists the home page and every tool, on desktop and mobile.
- Redesign the home page as a quiet hub: short heading and trust line, flat card grid with a clearer card anatomy (icon plate, tool name, one-line description), and no decorative labels or extra CTA copy.
- Replace the single-line footer with a trust footer: local-execution statement and a link to the GitHub repository. Remove the MIT mention from the UI.
- Self-host the variable Archivo typeface (subset woff2, preloaded) as the single UI family across shell and tool pages; keep the system monospace stack for code fields.
- Unify tool page UI: shared button sizing and segmented control, inline error/status presentation, action placement near the content they act on (copy near output, QR download under the preview), consistent move/remove vocabulary, a shared flatten-confirmation modal, and removal of redundant empty states and repeated per-page trust copy.
- Update `tool-index` requirements for the header disclosure and footer, and introduce shared UI foundation requirements.

## Capabilities

### New Capabilities

- `ui-foundations`: shared visual foundations and control conventions used across the shell and all tool pages — typography, buttons, segmented controls, inline errors, status feedback, and confirmation dialogs.

### Modified Capabilities

- `tool-index`: header navigation becomes a disclosure menu; footer carries the trust statement and GitHub link; home page presentation and card anatomy are updated.

## Non-goals

- Adding new tools, routes, or changing any tool's processing logic, outputs, or privacy/network behavior.
- Changing theme detection, persistence, or the existing color tokens' light/dark behavior.
- Adding runtime dependencies or external font/CDN requests; the font is bundled with the app.
- Updating the README or license text.

## Impact

- Affected code: `src/App.svelte`, `src/pages/Home.svelte`, `src/app.css`, all five tool pages under `src/pages/`, shared UI components under `src/lib/ui/`, `index.html`, and bundled font assets under `public/fonts/`.
- Deploy/bundle impact: one self-hosted variable font asset; no new npm dependency.
