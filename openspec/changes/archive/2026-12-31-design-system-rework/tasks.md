## 1. Scaffold, theme, and mode fix

- [x] 1.1 Spike the pinned Skeleton v5 package: confirm the light/dark mode selector, Toast toaster API, Dialog/Portal usage, and FileUpload parts; note findings in a comment at the top of the toast store only if an API differs from design.md
- [x] 1.2 Install exact-pinned `tailwindcss`, `@tailwindcss/vite`, `@skeletonlabs/skeleton`, `@skeletonlabs/skeleton-svelte`; add `@tailwindcss/vite` to `vite.config.ts` keeping `base: '/tools/'` and the pdfjs plugin untouched
- [x] 1.3 Create `src/ferramentas-theme.css` from the Skeleton Theme Generator mapping current tokens (surface stops, primary accent stops, outline, base font colors, 14px/20px edges), add the seven `--color-tool-*` `@theme` colors from `TOOLS[].tint` hex values with a cross-reference comment in both places
- [x] 1.4 Rewire `src/app.css` as the Tailwind + Skeleton + theme entry while keeping the legacy token/class layer and Archivo `@font-face` intact for unmigrated pages; set Archivo as the Skeleton base font family
- [x] 1.5 Move the light/dark marker to `data-mode` in `index.html` (static `data-theme="ferramentas"`, pre-paint script writes `data-mode`) and `src/lib/state/theme.svelte.ts` in the same commit; keep localStorage key/format unchanged; add `@custom-variant dark` only if needed
- [x] 1.6 Verify phase: `npm run check`, `npm test`, `npm run build` pass; manual check for no theme flash and correct persisted choice in light and dark

## 2. Shared wrappers, toast host, and icons

- [x] 2.1 Rewrite `ConfirmDialog.svelte` on Skeleton Dialog + Portal behind its existing props; verify Escape cancels, Cancelar does not compress, Continuar proceeds, per ui-foundations spec
- [x] 2.2 Rewrite `PresetOptions.svelte` on RadioGroup and `StepFlow.svelte` on Steps behind their existing props; restyle `GroupSwitcher.svelte` and `DocActionButton.svelte` with utilities
- [x] 2.3 Add toast store `src/lib/state/toast.svelte.ts` (Skeleton toaster, success helper, Portuguese messages) and mount the single provider in `App.svelte`
- [x] 2.4 Replace `ToolIcon.svelte` internals with `@lucide/svelte` (install pinned) behind the same `icon`/`size` props; replace inline brand gear, sun/moon, and home SVGs in `App.svelte`; remove hand-copied paths from the icon component
- [x] 2.5 Verify phase: `npm run check`, `npm test`, `npm run build` pass; manually confirm the dialog scenarios and that a toast appears exactly once from a wired page

## 3. Home logic: search, favorites, recents

- [x] 3.1 Add pure `filterTools(tools, query)` (case-insensitive, label + blurb) to `src/lib/tools.ts` and unit tests in a colocated `tools.test.ts`
- [x] 3.2 Add pure favorites/recents operations (toggle, push-recent capped at 5 with dedupe, prune unknown routes, tolerant parse of stored `{value, savedAt}` envelopes) with colocated unit tests
- [x] 3.3 Add `src/lib/state/favorites.svelte.ts` store following the theme-store pattern (localStorage `favorites`/`recents` keys, try/catch fallback to empty on corrupt/unavailable storage)
- [x] 3.4 Record recents on navigation to tool pages in the router layer (home excluded), most-recent-first
- [x] 3.5 Verify phase: `npm run check`, `npm test` (new pure-module tests green), `npm run build` pass

## 4. Shell and Home restyle

- [x] 4.1 Restyle `App.svelte` shell (sidebar, topbar, bottom nav, footer) with utilities and Skeleton presets, blue primary for emphasized actions; preserve grouped nav, current-page marking, and the four-destination mobile bar from tool-index spec
- [x] 4.2 Rebuild `Home.svelte`: search field with empty message, Favoritos and Usados recentemente sections ahead of groups, favorite toggle as a sibling button beside (not inside) each card link, per-tool tint plates from `--color-tool-*`
- [x] 4.3 Verify phase: `npm run check`, `npm test`, `npm run build` pass; manually walk tool-index scenarios (filter, no-match, clear, favorite persists after reload, recents order, unknown stored id ignored) at desktop and phone widths

## 5. Text, network, and development pages

- [x] 5.1 Migrate `Base64.svelte`: SegmentedControl for direction, copy success via toast, inline errors unchanged; delete its scoped CSS
- [x] 5.2 Migrate `Qr.svelte`: fields and download action adjacent to preview, success via toast; delete its scoped CSS
- [x] 5.3 Migrate `Cron.svelte`: fields, next-runs/result presentation; delete its scoped CSS
- [x] 5.4 Migrate `HttpRequester.svelte` request side: method/URL fields, header rows, body, proxy Switch with its warning, inline URL/proxy errors; delete related scoped CSS
- [x] 5.5 Migrate `HttpRequester.svelte` response side: view/format/mode segmented controls, fullscreen and copy (toast), download; delete remaining scoped CSS
- [x] 5.6 Verify phase: `npm run check`, `npm test`, `npm run build` pass; manual pass on Base64 copy toast, QR download, cron errors inline, HTTP send/cancel/response tabs

## 6. Documentos trio

- [x] 6.1 Adapt the shared Documentos kit in `Pdf.svelte`, `PdfCompress.svelte`, `ImagesToPdf.svelte` to Skeleton FileUpload dropzone parts (or restyled custom dropzone if the spike in 1.1 shows a conflict), keeping doc-item cards, thumbnails, and reordering custom
- [x] 6.2 Migrate `Pdf.svelte` editor: page selection/range, rotate/duplicate actions, presets, export in sticky inspector / mobile bottom action bar, success toast, flatten confirmation via new ConfirmDialog
- [x] 6.3 Migrate `PdfCompress.svelte`: presets, compression progress/result panel as toast plus result area, flatten confirmation
- [x] 6.4 Migrate `ImagesToPdf.svelte`: image grid, add-tile dropzone, generation sticky/bottom action, result download
- [x] 6.5 Verify phase: `npm run check`, `npm test`, `npm run build` pass; manual pass on drop, reorder/remove wording and 44px touch targets, preset parity between Editor and Compressor, step indicator advancing, sticky action reachable on a long phone grid

## 7. Cleanup and final verification

- [x] 7.1 Delete the legacy token/class layer from `src/app.css` and every remaining scoped `<style>` block; grep `src/` for orphaned legacy classes (`.btn`, `.field`, `.segmented`, `.card`, `.dropzone`, `.presets`, `.result-panel`) leaving only intentional Skeleton preset classes
- [x] 7.2 Confirm no external font or asset requests were introduced and the Archivo preload still matches the served `public/fonts` file
- [x] 7.3 Run `npm run check`, `npm test`, `npm run build` from a clean state; run `openspec validate design-system-rework`
- [x] 7.4 Manual final pass against ui-foundations and tool-index scenarios in light and dark at desktop, tablet (icon rail), and phone widths, including reduced-motion behavior

## 8. Feedback round 2 (manual review)

- [x] 8.1 Restore the Cron signature input: large centered monospace expression field with the per-field token row, whole page a centered composition per the alignment policy
- [x] 8.2 Style native selects (Método and any others) to match text inputs: shared min-height, border, radius, custom chevron via `appearance-none`, baselines aligned with adjacent inputs
- [x] 8.3 Make the proxy Switch change color when checked (warning accent); if Skeleton's component CSS out-specifies utilities, use the inline pair-variable technique from `Segmented.svelte`
- [x] 8.4 Hover/active pass: visible hover states on nav items, tool cards, pills, icon buttons, and list rows using surface pair utilities with `transition-colors`
- [x] 8.5 Apply the alignment policy: Cron centered; Home, Base64, QR, HTTP, and the Documentos trio left-aligned in the shared container; remove mixed centered blocks
- [x] 8.6 Home search refinements: flat "Resultados" grid with live Portuguese count while searching, hide favorites/recents/groups during search, Escape clears, visible clear affordance, group-name matching
- [x] 8.7 Verify phase: `npm run check`, `npm test`, `npm run build` pass; settled-frame screenshots of every page in light and dark at desktop and phone widths against the new requirements

## 9. Drop dark mode (light only)

- [x] 9.1 Remove the theme toggle UI from `App.svelte`: sidebar "Tema" row, topbar theme button, theme icon snippet, and Sun/Moon imports
- [x] 9.2 Delete `src/lib/state/theme.svelte.ts` and the pre-paint bootstrap script in `index.html`; keep static `data-theme="ferramentas"`; set `color-scheme: light` unconditionally in `app.css` and remove `@custom-variant dark` plus `data-mode` rules
- [x] 9.3 Grep `src/` for leftovers (`data-mode`, `dark:`, `theme.current`, `theme.toggle`, `prefers-color-scheme`) and remove them; stored `theme` localStorage key stays untouched and ignored
- [x] 9.4 Verify phase: `npm run check`, `npm test`, `npm run build` pass; screenshots confirm light rendering under an OS-dark profile and with a seeded stored `dark` value, with no toggle visible

## 10. Clear recents control

- [x] 10.1 Add `clearRecents()` to the favorites store (empties the list, removes the `recents` localStorage key) and render a "Limpar" button in the Usados recentemente heading, only while recents exist; favorites unchanged
- [x] 10.2 Verify phase: `npm run check`, `npm test`, `npm run build` pass; manually confirm clearing hides the section and survives reload

## 11. Bug-fix batch (round 3)

- [x] 11.1 Replace all invalid Skeleton paired/tonal token names in `src/` with valid ones and confirm the built CSS emits the classes
- [x] 11.2 Make the confirmation dialog opaque with a dimmed backdrop, warning icon plate and secondary Cancelar; restyle success toasts as solid white cards with tonal icon and close control
- [x] 11.3 Make selected GroupSwitcher and Segmented items clearly distinct with raised white pill, dark bold text and ring/shadow
- [x] 11.4 Equalize Base64 Entrada/Saída header and body heights; reject non-canonical Base64 padding bits in `codec.ts` with tests
- [x] 11.5 Add explicit square SVG dimensions to QR icon pool so downloaded PNG keeps icon proportions; add test
- [x] 11.6 Fix HTTP companion Switch checked state to keep the thumb inside the track while using the warning color
- [x] 11.7 Let the Cron signature input's responsive clamp font size win over the global input default
- [x] 11.8 Extend Images-to-PDF with selection/range, drag+touch reorder, rotate, duplicate, and export of only selected images; add model tests and worker rotation support
- [x] 11.9 Update proposal, design and capability deltas for the bug-fix batch; run `openspec validate design-system-rework --strict`
- [x] 11.10 Verify phase: `npm run check`, `npm test`, `npm run build` pass; headless Firefox checks computed styles, screenshots, OS-dark profile, Base64 invalid input, QR icon dimensions, Switch bounds, and Images-to-PDF generation

## 12. Clear/reset controls and QR rework (round 4)

- [x] 12.1 Add header "Limpar" controls to PDF editor, Comprimir PDF, Imagens para PDF, Base64 and HTTP requester; reset state, release worker sources and object URLs, restore presets/defaults, disable while busy and hide when empty
- [x] 12.2 Add "Restaurar padrão" to Cron resetting to `0 9 * * 1-5`, updating the URL hash, disabled at default
- [x] 12.3 Rework QR rendering options: explicit pixel size, quiet-zone margin, square/rounded modules, square/rounded clipped corners, crisp icon rasterization at target size; redraw/align icon pool and update tests
- [x] 12.4 Rebuild QR page appearance controls (size 256–2048 px, margin slider 0–8, modules, corners) wired live to preview and PNG download
- [x] 12.5 Update proposal, design and capability deltas for clear/reset and QR styling; run `openspec validate design-system-rework --strict`
- [x] 12.6 Verify phase: `npm run check`, `npm test`, `npm run build` pass; browser checks cover QR options and 256×256 export plus clear/reset on all six tools
