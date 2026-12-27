## 1. Visual foundation (`app.css`)

- [x] 1.1 Add light-first color tokens (paper/ink, per-tool tints) with derived dark counterparts under existing `light-dark()` tokens
- [x] 1.2 Add elevation (3 shadow tokens), radius, spacing, and type scales; restyle `.btn`/`.segmented`/`.card`/`.field` to use them with unchanged defaults
- [x] 1.3 Add shared Documentos kit classes (stage/dropzone, document plate, item-card anatomy, option cards, result panel, step indicator) and one global `prefers-reduced-motion` rule; verify no page regresses (`npm run check`)

## 2. Grouping data and app shell

- [x] 2.1 Add `group` (Documentos/Texto), `shortLabel`, and `tint` presentation fields to each entry in `src/lib/tools.ts`; no route/order/label changes
- [x] 2.2 Replace the disclosure menu in `src/App.svelte` with grouped sidebar (≥1024px) and icon rail (768–1023px); keep brand home link, current-page marking, theme toggle, and GitHub link
- [x] 2.3 Add mobile layout: slim sticky top bar + 4-item bottom nav (Início, Documentos → first Documentos route with active state on any Documentos route, QR code, Base64) with safe-area padding; remove menu open/close state and handlers

## 3. Home and Texto pages

- [x] 3.1 Rebuild `Home.svelte` as grouped Documentos/Texto sections with tinted icon plates, featured first Documentos card, and compact rows on mobile
- [x] 3.2 Restyle `Qr.svelte`: grouped control sections, icon-option chips, sticky preview stage on desktop, preview directly under the text field on mobile, download in the mobile bottom action bar (same element)
- [x] 3.3 Restyle `Base64.svelte`: editor-panel headers, segmented pill switch, URL-safe chip, circular Trocar button straddling the pane seam (centered between stacked panes on mobile)

## 4. Documentos kit

- [x] 4.1 Extract one preset option-cards component fed by existing `COMPRESSION_PRESETS`; use it in both the PDF editor export area and Comprimir PDF
- [x] 4.2 Add the Documentos switcher pill row (same loop/filter as nav groups) and the 3-step indicator derived from each page's existing loaded/selected/result state
- [x] 4.3 Unify item actions: shared footer anatomy for Editor pages and image items, visible labels on larger viewports, icon-only ≥44px on small/coarse viewports with full `aria-label`/`title`

## 5. Documentos page layouts

- [x] 5.1 `Pdf.svelte`: workspace grid + sticky inspector (selection panel, export option cards, primary action, result); selected-page ring/tint and insertion-line drag states; compact add strip once pages are loaded; mobile 2-column grid with bottom action bar
- [x] 5.2 `PdfCompress.svelte`: centered column, document plate for the loaded file, preset option cards in a row (stacked on mobile), stat result panel tinted by existing `usedOriginal`/`usedFallback` flags
- [x] 5.3 `ImagesToPdf.svelte`: stage with camera/files tiles and merged empty invitation, 2-column item grid, sticky inspector / mobile bottom action bar, shared result panel

## 6. Shared chrome and verification

- [x] 6.1 Restyle `ConfirmDialog` (bottom sheet on mobile, centered card on desktop) and verify z-index layering against top bar, action bars, and bottom nav
- [x] 6.2 Screenshot QA matrix: 360/768/1280px × light/dark × empty/loaded/result states for every page; fix contrast (tints), overflow, and bar/content overlap findings
- [x] 6.3 Run `npm run check`, `npm test`, and `npm run build`; confirm existing behavior tests pass unchanged and no new dependency was added
