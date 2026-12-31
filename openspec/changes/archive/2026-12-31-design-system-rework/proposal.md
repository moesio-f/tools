## Why

The UI relies on 671 lines of global CSS plus roughly 1,900 lines of scoped CSS across pages, six shared components, hand-rolled dialog focus handling, and hand-copied SVG icons. Every page re-implements layout and feedback, making consistency expensive.

## What Changes

- Replace hand-written CSS with Tailwind CSS v4 and Skeleton on a custom neutral theme keeping Archivo and the seven tool tints.
- Rebuild shared primitives in `src/lib/ui/` on Skeleton: buttons/fields, segmented control, dialog, radio cards, steps, switch, dropzone, progress, and `@lucide/svelte` icons.
- **BREAKING** Delete the old near-black `--primary`; primary actions use near-black filled surface presets, with blue reserved for accents and links.
- **BREAKING** Move transient success feedback (copy, download, export) from inline text to toasts; validation and operation errors stay inline.
- Add Home search/filter, favorites and recents stored only on the device.
- Restyle the shell and every page; remove legacy global classes and scoped CSS.
- **BREAKING** Drop dark theme: light appearance only, no toggle/store/bootstrap; ignore OS preference and stored `theme`.
- Fix review bugs: use only valid Skeleton paired/tonal tokens (opaque modal, clean success toast, distinct selected states, contained Switch thumb); equal Base64 panels and canonical padding-bit validation; square QR icon download; Cron signature input sizing; Images-to-PDF editor parity (selection, range, drag/touch reorder, rotate, duplicate, export selected).
- Add clear/reset controls to stateful tools (PDF editor, Comprimir PDF, Imagens para PDF, Base64, HTTP requester) and a default reset to Cron, releasing workers, object URLs, results and errors.
- Rework QR generation: crisp vector icons rasterized at target size plus controls for output size (256–2048 px), quiet-zone margin, module shape and corner rounding, applied live and on PNG download.

## Capabilities

### New Capabilities

None; no new tool is added. Home improvements extend the existing `tool-index` capability.

### Modified Capabilities

- `ui-foundations`: toast/inline feedback split, primary color, Tailwind/Skeleton tokens; opaque dialog, paired-panel alignment, selected/checked states, switch containment, Cron input sizing, clear/reset control convention.
- `tool-index`: search/filter, favorites, recents; light-only theme; navigation unchanged.
- `pdf-editor`: clear workspace control.
- `pdf-compressor`: clear loaded PDF control.
- `base64-codec`: inline validation also rejects non-canonical unused padding bits; clear input control.
- `images-to-pdf`: selection/range, drag and touch reorder, rotate/duplicate, export selected images; clear image list.
- `http-requester`: clear request and response control.
- `qr-generator`: styling controls (size, margin, modules, corners), configurable PNG size, crisp proportioned icon.
- `cron-scheduler`: large responsive signature expression input; reset to default expression.

## Non-goals

- No React rewrite, SvelteKit migration, backend, accounts, or tracking; local execution stays absolute.
- No new tools or unrelated tool-logic/worker changes beyond the targeted Base64, QR, Images-to-PDF and clear/reset work.
- No visual test infrastructure (for example Playwright screenshots).
- No Skeleton app-shell components; sidebar and bottom bar stay custom.

## Impact

- Dependencies (justified in `design.md`): `tailwindcss`, `@tailwindcss/vite`, `@skeletonlabs/skeleton`, `@skeletonlabs/skeleton-svelte`, `@lucide/svelte`.
- Affected: `vite.config.ts`, `src/app.css`, `index.html`, removal of `src/lib/state/theme.svelte.ts`, `src/App.svelte`, all `src/pages/` and `src/lib/ui/`, new favorites/recents state, Base64 codec, QR icons/render, Images-to-PDF model/worker.
- Deploy unchanged: static Vite build to GitHub Pages at `/tools/`.
