## Context

See proposal.md for motivation. Current state that shapes the approach:

- Svelte 5 (runes) + Vite 8 SPA, no Tailwind, no component library. Logic lives in pure modules under `src/lib/<tool>/` with Vitest tests; UI pages are thin and untested.
- Styling today: token layer in `src/app.css` (671 lines, `light-dark()`, warm palette, Archivo self-hosted from `public/fonts/`), global classes (`.btn`, `.field`, `.segmented`, `.card`, `.dropzone`, `.presets`, `.result-panel`), and ~1,900 lines of scoped CSS across 13 Svelte files.
- Only six shared components in `src/lib/ui/`; `ConfirmDialog.svelte` hand-rolls focus trap (170 lines), and ~20 SVG icons are hand-copied paths (`ToolIcon.svelte` plus inline SVG in pages and `App.svelte`).
- Theme state: `index.html` pre-paint script and `src/lib/state/theme.svelte.ts` both write `data-theme="light|dark"` from localStorage key `theme`. This attribute collides with Skeleton theme registration (see Decisions).
- Deploy: push to `main` runs check/test/build and publishes to GitHub Pages at base `/tools/`. There is no staging environment.

## Goals / Non-Goals

**Goals:**

- One light theme (tokens) across shell and all pages, preserving Archivo and per-tool tints.
- Shared interactive primitives with correct keyboard, focus, and ARIA behavior, owned as thin wrappers in `src/lib/ui/` so pages keep calling the interfaces they already use where one exists.
- Delete legacy global classes and per-page scoped CSS; styling lives in Tailwind utilities and Skeleton presets in templates.
- Home search/filter, favorites, and recents with device-local persistence only.
- `npm run check`, `npm test`, and `npm run build` green at every migration phase boundary.

**Non-Goals:**

- No changes to unrelated tool logic, routing behavior, or Vite base/Pages deploy; targeted work covers Base64 validation, QR icon rendering and styling controls, Images-to-PDF selection/rotation, and clear/reset controls.
- No new visual regression tooling; spec scenarios are verified manually per phase.
- No Skeleton navigation/app-shell components; sidebar and bottom bar remain custom markup, restyled.

## Decisions

### Skeleton + Tailwind v4 on Svelte 5; React libraries rejected
Mantine, MUI, and shadcn/ui are React-only; adopting them means rewriting the SPA in React. Skeleton ships `@skeletonlabs/skeleton-svelte` on Svelte 5 with Tailwind v4 and Zag-based Dialog, SegmentedControl, RadioGroup, Steps, Switch, FileUpload, Progress, Tabs, and Toast. Alternatives considered: shadcn-svelte (copy-in code we would own and maintain, same Tailwind rewrite cost, no installed upgrade path), Bits UI alone (behavior only, we still author every style, same problem as today), and formalizing our own CSS components (keeps the hand-rolled focus/ARIA burden). Skeleton chosen for turnkey accessible primitives. Pin exact versions of `tailwindcss`, `@tailwindcss/vite`, `@skeletonlabs/skeleton`, `@skeletonlabs/skeleton-svelte` at scaffold time; Skeleton v5 renamed theme tokens from v4, so unpinned ranges are a churn risk.

### Custom warm theme file; Archivo stays self-hosted

Revised after manual review round 1: the palette moved from the original warm beige to **neutral zinc surfaces following shadcn conventions** (near-black `#09090b`-based surface scale for dark stops that now go unused, near-black primary buttons, blue reserved for accents and links). The warm `ferramentas` theme file remains the token source but its surface stops now carry the zinc values; radius tokens sit at shadcn scale (base 0.5rem, container 0.625rem). Archivo stays self-hosted: keep the existing `@font-face` and preload in `index.html`; do not adopt Fontsource, keeping zero external font requests. Set the Skeleton base font-family token to Archivo. The seven tool tints are not Skeleton palette roles; define them as Tailwind `@theme` colors `--color-tool-*` sourced from `TOOLS[].tint` values in `src/lib/tools.ts` (single source stays the `tint` field; theme colors duplicate the hex once, noted as a drift risk).

### `data-theme` collision: Skeleton owns the name; mode machinery removed entirely
Superseded during implementation: the first build moved light/dark to a `data-mode` attribute, but dark mode was then dropped by decision. Final state: `index.html` statically carries `data-theme="ferramentas"` and nothing writes a mode attribute; there is no bootstrap script, no theme store, and no `@custom-variant dark`. The app sets `color-scheme: light` only, so the light-dark pair tokens everywhere resolve their light branch permanently. The stored `theme` localStorage key is simply ignored (no migration).

### Wrappers in `src/lib/ui/` preserve existing component APIs
Pages keep calling what they call today where a wrapper exists:
- `ConfirmDialog`: same props (`title`, `message`, labels, `oncancel`, `onconfirm`); internally Skeleton Dialog + Portal replacing the hand-rolled trap, backdrop, bottom-sheet mobile CSS expressed in utilities.
- `PresetOptions`: same props/rendering contract; internally native radio inputs restyled with utilities (verified: `skeleton-svelte` 5.0.7 ships no RadioGroup component).
- `StepFlow`: same props; internally a custom ordered list with indicator dots and separators (Zag Steps layout proved unsuitable for the compact inline indicator during implementation).
- `GroupSwitcher`, `DocActionButton`: stay custom markup, restyled with utilities (links and buttons need no primitive).
New wrappers only where Skeleton replaces duplication: segmented control (Base64 direction, HTTP response views), switch (HTTP proxy), toast host.
FileUpload was evaluated and not adopted: the Documentos pages keep their custom dropzone markup and handlers (drag state, multiple/camera inputs), restyled with utilities. Skeleton Dialog is headless by design, so the wrapper owns its classes; that is expected, not a gap.

### Interaction-state contract
Every interactive control gets a visible hover state and a distinct checked/selected state, per the ui-foundations requirement added in round 2. Native selects are styled to match text inputs (shared min-height, border, radius, custom chevron via `appearance-none`). Lesson from implementation: Skeleton's own component CSS (Zag `data-*` rules) out-specifies Tailwind utilities on component anatomy parts, which produced white-on-white selected tabs; the root cause was relying on invalid paired token names that generate no CSS. After moving to valid paired tokens/presets, `Segmented.svelte` and `GroupSwitcher.svelte` mark the selected item with a raised white pill, bold dark text and a subtle ring/shadow over the muted track, verified by computed styles and screenshots.

### Round 3: valid paired tokens and targeted bug fixes
Manual review of the migrated UI surfaced transparent surfaces and weak states caused by Skeleton paired token names that do not exist (for example `surface-50-900`, `preset-filled-surface-50-900`, `preset-tonal-surface-500`, `preset-tonal-warning-500`, `preset-tonal-error-500`); those classes emit no CSS. The fix uses only valid pairs/presets confirmed in the built stylesheet: `surface-50-950`, `preset-filled-surface-50-950`, `preset-tonal`, `preset-tonal-warning`, `preset-tonal-error`, and the standard 50-950/100-900/200-800/300-700 scales.

- **Dialog and toasts**: `ConfirmDialog` renders an opaque white panel (`bg-surface-50-950`) over a dimmed `bg-surface-950/60` backdrop with a tonal warning icon plate and a secondary Cancelar button. Toasts use a custom white card with border/shadow, a tonal icon plate per toast type, dark title text and a clean close button, avoiding Skeleton's default colored success root.
- **Base64 panels and validation**: Entrada/Saída share a fixed 48px header and `flex-1` textareas in `flex-col` cards so both boxes match despite the Copiar button. `decode` additionally rejects non-canonical unused padding bits (`AB`, `AB==`) with a Portuguese inline error; valid unpadded input still decodes.
- **QR download**: every icon SVG declares `width="24" height="24"` next to its `viewBox` so the rasterized icon has a square intrinsic ratio and `drawImage` does not squash it. Unit test asserts the attributes.
- **HTTP companion Switch**: Skeleton's base checked thumb uses `transform: translateX(1rem)`; mixing a Tailwind `translate-x-*` utility with it double-shifted the thumb out of a widened track. The fix keeps Skeleton's `w-10` track and base thumb transform, colorizing the checked track with the warning token; computed bounds confirm the thumb stays inside.
- **Cron input**: the global `.input/.select/.textarea { font-size }` utility rule overrode the arbitrary clamp utility at equal specificity. It now sets `--field-size` in the utilities layer while `.input` uses `font-size: var(--field-size)`, letting `text-[clamp(20px,4.5vw,28px)]` win (measured 28px on desktop, ~20px on phone).
- **Images-to-PDF editor parity**: pure helpers in `src/lib/images-pdf/model.ts` add selection toggle/all/range, arbitrary move, 90° rotate, duplicate and selected-export, all tested. The page adds per-image checkboxes, select all/clear/range, desktop drag reorder alongside the existing touch move buttons, rotate/duplicate actions, and mobile-safe controls; the worker rotates the canvas before embedding and generation sends only selected images.
- **Light-only verification**: under a headless Firefox profile reporting `prefers-color-scheme: dark`, `matchMedia` matches dark but computed `color-scheme` is light and cards, inputs and buttons still resolve the light zinc palette.

### Round 4: clear/reset controls and QR rework
Review of real use surfaced two gaps: long-lived tool state had no quick reset, and QR generation lacked output/styling controls and crisp icon rendering.

- **Clear/reset controls**: PDF editor, Comprimir PDF, Imagens para PDF, Base64 and HTTP requester get a secondary "Limpar" button (Eraser icon) in the page header, shown only when there is work or an error to clear and disabled while loading, exporting, generating, compressing or sending. Each handler resets tool state and releases owned resources: PDF sources are removed from the worker and pdf.js documents closed, compression results revoke their object URLs, Images-to-PDF revokes preview URLs, and HTTP revokes the response blob URL while restoring method GET, one empty header row, empty body, companion off/default template and default view toggles. Document presets return to defaults. Cron instead places "Restaurar padrão" next to "Copiar expressão", resets to `0 9 * * 1-5`, clears copy errors, updates the URL hash and stays disabled while already at default. No confirmation dialog: originals remain on the device and clearing is the explicit way to switch documents.
- **QR icons**: icon SVGs carry explicit `width="24" height="24"` plus `viewBox`, and `iconSvgAtSize` rewrites the root width/height to the target pixel size and sets `preserveAspectRatio="xMidYMid meet"` before loading as a data URL, so the browser rasterizes the vector at the actual patch resolution instead of upscaling a small bitmap. The icon pool was redrawn/aligned with consistent 24px geometry and re-verified at export size.
- **QR styling**: `renderQR` now takes explicit pixel `size` (replacing `scale`) plus `margin` (0–8 modules, default 4), `shape` (square or rounded modules) and `corners` (square or rounded canvas corners). Rounded corners clip background and modules to the rounded path, leaving transparent outer corners. The preview always renders at 1024px and reacts to every option; download renders offscreen at the selected 256/512/1024/2048px size. The page adds an "Aparência" card with a size segmented control, margin slider showing the module count and a scanning hint, and module/corner segmented controls. Tests cover icon intrinsic dimensions and `iconSvgAtSize` rewriting.

### Alignment policy and the Cron signature input
Two alignment modes only, so differences read as intentional: centered composition for single-focal-input lookup tools (Cron), left alignment within the shared content width for everything else (Home, Base64, QR, HTTP, Documentos trio). The Cron page keeps its signature presentation restored after round-2 feedback: a large centered monospace expression input with the per-field token row beneath it, followed by left-aligned structured results inside the centered block. Round 1's standard-input treatment of Cron is reversed.

### Toast host as a small state module; errors remain inline
One Skeleton Toast provider mounted once in `App.svelte`. A store in `src/lib/state/toast.svelte.ts` mirrors the theme-store pattern and exposes a success helper pages call after copy/download/export. Validation and operation errors keep the current inline presentation (`error-box`, field error text, `role="alert"`) per the amended `ui-foundations` requirement. Toast count is transient by nature; no queue or persistence.

### Primary button becomes the accent color
The old near-black `--primary` token is deleted. Primary actions use the near-black filled-surface preset from the round-2 retokenize (see theme decision); ghost/secondary/danger keep current roles. This is a deliberate hierarchy change recorded as BREAKING in the proposal, with the segmented control staying visually distinct from primary buttons.

### Icons from `@lucide/svelte`
Replace `ToolIcon.svelte` internals and the inline SVGs in `App.svelte` and pages with `@lucide/svelte` components, tree-shaken per icon. `ToolIcon` keeps its `icon`/`size` props so call sites change only if their markup is already being rewritten. Icon names follow current Lucide paths already in use (gear brand mark, rotate, copy/duplicate, sun/moon).

### Favorites/recents/search as pure helpers plus a state store
- Pure logic in testable modules, per project convention: `filterTools(query)` (case-insensitive match on label/blurb) and favorites/recents list operations (`toggleFavorite`, `pushRecent` capped at 5, pruning unknown route ids, tolerant parsing of corrupt stored JSON). Colocated Vitest tests (`tools.test.ts`, favorites state test) follow the existing `*.test.ts` pattern next to pure modules.
- Store `src/lib/state/favorites.svelte.ts` follows `theme.svelte.ts`: `$state`, localStorage read on init, write on change, try/catch fallback to empty. Keys: `favorites`, `recents`, same `{value, savedAt}` envelope as theme for consistency.
- Router records a recent on every navigation to a tool page (not home), in `router.svelte.ts` or its effect in `App.svelte`, whichever keeps the store dependency one-directional.
- Home renders Favoritos and Usados recentemente sections before groups only when non-empty; searching shows one flat Resultados grid (round-2 revision). A "Limpar" button in the Usados recentemente heading calls a `clearRecents()` store method that empties the list and removes the `recents` key; favorites are untouched. Favorite toggle is a sibling button next to the card link, never nested inside the `<a>`.

### Migration by phase inside one change; legacy CSS coexists until each page moves
Tailwind/Skeleton scaffolding lands first with legacy `app.css` classes still serving unmigrated pages, so the app builds at every step. Each page group converts templates to utilities and deletes its scoped CSS in the same step; the legacy token/class layer is deleted only in the final cleanup task when no page references it. Order: scaffold + theme + mode fix, `src/lib/ui/` wrappers and toast host, shell + Home (search/favorites), Base64/QR/Cron/HTTP, Documentos trio, cleanup + spec archive prep.

## Risks / Trade-offs

- [Big-bang review size: ~4,500 lines of templates change in one change] → Phase commits with green check/test/build per phase; merge to `main` (which deploys) only after cleanup phase.
- [No visual tests exist; regressions are manual] → Per-phase manual pass against spec scenarios in a browser, desktop and phone widths.
- [Skeleton v5 token/API churn across minor versions] → Pin exact versions at scaffold; record them in the cleanup task output.
- [`data-mode` assumption may not match Skeleton v5's mode selector] → Task 1 spike against the installed package before any page work; fix is confined to bootstrap + theme store + theme file.
- [Tint hex duplicated between `tools.ts` and theme CSS can drift] → Comment in both places pointing at the other; acceptable until a build-time generation step is justified.
- [Tailwind v4 requires modern browser CSS (`@theme`, color-mix already in use)] → Same browser floor the current stylesheet already assumes; no polyfill added.
- [Toast root must exist exactly once or toasts silently fail] → Mount in `App.svelte` only; verify copy toast on Base64 as the first manual check after the wrapper phase.

## Migration Plan

1. **Scaffold**: install pinned deps, add `@tailwindcss/vite` to `vite.config.ts`, create `src/ferramentas-theme.css`, rewire `src/app.css` entry, `index.html` + theme store to `data-mode`. Verify check/test/build and no-flash theme in both modes.
2. **Wrappers**: rewrite `src/lib/ui/` components on Skeleton, add toast host/store, swap icons to lucide. Verify dialog Escape/Cancelar/Continuar behavior matches spec.
3. **Shell + Home**: restyle `App.svelte`, add search/favorites/recents state and sections. Verify spec scenarios for tool-index.
4. **Tool pages**: migrate Base64, QR, Cron, HTTP; then Documentos trio (dropzones, Steps, presets, sticky/bottom actions).
5. **Cleanup**: delete legacy tokens/classes and remaining scoped CSS, confirm no `class="btn|field|segmented"` remnants, run full check/test/build, manual pass.
6. **Rollback**: before merge, revert phase commits; after merge, revert the change commit and push (Pages redeploys previous build). No data migration exists to undo; stored favorites/recents keys are additive and ignored by older builds.

## Open Questions

Resolved during implementation (was open after planning):

- Skeleton v5 light/dark selector: confirmed as Tailwind's `dark` variant driven by `data-mode`; superseded — dark mode was dropped after implementation, so the bootstrap, theme store, and `@custom-variant dark` are removed (group 9 tasks) and only the light branch of the pair tokens is ever used.
- Toast API shape: confirmed; `createToaster()` from `skeleton-svelte` returns the Zag store with `success()`, consumed by one `Toast.Group` in `App.svelte`.
- FileUpload fit: evaluated and rejected for the PDF pages; custom dropzone markup kept (see wrapper decision).
