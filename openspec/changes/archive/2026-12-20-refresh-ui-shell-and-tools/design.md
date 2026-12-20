## Context

See `proposal.md - Why`. The app is a Svelte 5 SPA with a single shell in `src/App.svelte`, a token/class layer in `src/app.css`, one home page and five tool pages. `src/lib/tools.ts` is the single source for tool order, labels, blurbs and icons, consumed by both the header and the home cards. Existing specs are in `openspec/specs/`; `tool-index` currently mandates inline header links, and the tool pages repeat local styles for intros, error boxes, dropzones, buttons and the flatten-confirm modal.

## Goals / Non-Goals

**Goals:**
- Adopt the "quiet hub" direction: calm layout, strong typographic hierarchy, one self-hosted typeface, minimal copy, no decorative chrome.
- Make the shell scale to any number of tools: brand → home, one `Menu` disclosure, theme toggle, trust footer.
- Give the home page a clear opening and cards with a more considered anatomy while keeping a flat responsive grid.
- Centralize only the patterns that are genuinely shared, keeping page-specific layout local and tool logic untouched.
- Keep all existing local-only, routing, theme and tool behaviors intact.

**Non-Goals:**
- New tools, routes, data logic, or changes to PDF/QR/Base64/Images processing.
- A palette rewrite or dark-mode token redesign; existing color tokens stay.
- Adding a component library, CSS framework, icon dependency, or runtime font dependency.
- README/license edits or changing license obligations.

## Decisions

### 1. Header: brand + Menu disclosure + theme toggle

- `App.svelte` owns `menuOpen` state and renders a single `SiteMenu`-style disclosure in the header (or keeps the markup inline if smaller). The trigger is a button labelled **`Menu`** with a chevron (`aria-expanded`, `aria-controls`); the panel anchors under it on desktop and spans the header width under it on mobile.
- The brand is the only home link. It is marked current on home. The menu lists **Início** first, a divider, then every tool from `TOOLS` with its 16px `ToolIcon` and label. The current row gets the active state. Menu closes on link activation, Escape, outside click, and route change.
- No inline links remain in the header at any breakpoint. Alternative considered: icon-only trigger — rejected because a labelled trigger is clearer and scales as tools grow.
- Accessibility: trigger keeps focus while open; Escape returns focus to the trigger; panel links are normal anchors so keyboard and screen-reader navigation work without a focus-trap dependency.

### 2. Typography and tokens

- Self-host **Archivo** variable (weights 400–700, OFL) as one woff2 subset covering Latin/pt-BR with its license file alongside (`public/fonts/`). Declare `@font-face` in `app.css`, preload via `index.html`, use `font-display: swap`. Reference public assets so Vite's `/tools/` base is applied in both dev and build; verify the built `dist/` path.
- Add `--font` pointing at Archivo; keep a `--font-mono` stack for code fields (Base64 textareas). Set `font-feature-settings`/`font-variant-numeric` only where already needed (`.num`).
- Type scale: home heading `clamp(1.75rem, 3vw, 2.25rem)` / 600 / tight tracking; tool page h1 ~`1.5rem` / 600; card title ~`1.0625rem` / 600; body 15px; secondary copy 14px; hints/errors 12–13px. Line lengths kept under ~70ch for hero/supporting copy.
- Keep existing color, radius and spacing semantic tokens. Add only what the shared controls need (e.g. control height tokens or shared classes). No gradients, shadows, numbered markers, uppercase eyebrows, or arrows on cards.
- Alternative considered: keep system-ui — rejected because the user chose a self-hosted homogeneous face and typography is the main identity carrier in Direction B.

### 3. Home page: quiet hub

- `Home.svelte` renders a short heading (`O que você quer fazer?`) and a single trust line (`Tudo roda no seu navegador.`), then the flat `TOOLS` grid.
- Grid: `repeat(auto-fill, minmax(240px, 1fr))` with 16px gap, constrained by the existing `.inner` width. Cards keep a single anchor, no extra CTA text or category labels.
- Card anatomy: 48px icon plate (`--accent-soft` background, accent icon) → tool name → existing one-line blurb. Hover/focus: border shifts to accent and the icon plate strengthens; transition respects `prefers-reduced-motion`. Existing `aria-current`/focus-visible behavior stays.

### 4. Footer

- Shell footer becomes a two-part band inside `.inner`: left, the trust copy (`Tudo roda no seu navegador.` plus `Seus arquivos e textos não saem deste dispositivo.`); right, a `GitHub` link to `https://github.com/moesio-f/tools` with `target="_blank" rel="noreferrer"`. Stacks vertically on small screens. MIT text removed from UI only.

### 5. Shared UI foundations

Put shared presentation primitives in `src/app.css`; extract Svelte components only where markup/behavior is duplicated:

- **Buttons**: one `.btn` base sizing (min-height 40px; `@media (pointer: coarse)`/small screens 44px), with `.primary`, `.ghost`, `.danger` and a small `.btn.sm` only where a dense grid needs it. Remove per-page `.btn { min-height: 44px }` overrides.
- **Segmented control**: shared `.segmented` track + `.segment` active styling in `app.css`; Base64 direction uses it instead of `.btn.primary`.
- **Errors/status**: shared inline error class (soft error background, small radius, role preserved) and hint/status typography. Base64 copy confirmation becomes local button feedback (`Copiado!` inline, `aria-live="polite"`/button label change) clearing after ~2s; floating toast removed.
- **Page intro**: shared `.page-intro` styling in `app.css`; each intro trimmed to one purpose line. Remove repeated local-execution wording from tool intros (home/footer carry it).
- **Dropzone**: shared styling (or a tiny shared component if markup converges) for PDF editor and compressor; Images-to-PDF keeps its distinct multi-action add area but uses the same border/hover/error language. Remove the duplicate empty cards from PDF editor/compressor; keep Images-to-PDF's required empty invitation and disabled generation action.
- **ConfirmDialog**: one `src/lib/ui/ConfirmDialog.svelte` used by `Pdf.svelte` and `PdfCompress.svelte` for the flatten confirmation. Props for title/message/labels; dialog semantics (`role="dialog"`, `aria-modal`, labelled heading), focus Cancelar on open, Escape/Cancelar dismiss without compressing, backdrop click optional-cancel, Continuar confirms. No new dependency; focus trapping limited to initial focus + Escape if simple, or minimal loop if needed.
- **Document actions**: unify PDF page and Images-to-PDF item actions on "Mover para antes", "Mover para depois", "Remover" with directional icons (inline SVG or existing glyph approach — no icon dependency); destructive styling uses `--error`; touch-visible, hover-independent.

### 6. Per-page changes

- **Base64**: shared intro; segmented direction control; URL-safe checkbox aligned in controls; swap remains a secondary action near controls; copy moves into the output field header with inline confirmation; remove bottom action row and fixed toast. Code textareas keep mono.
- **QR code**: shared intro; icon radio options keep current behavior with shared styling; preview card stays right on desktop/stacked on mobile; "Baixar PNG" moves beneath the preview card (disabled until a preview exists).
- **PDF editor**: shared intro/dropzone; remove duplicate empty card; keep notice, toolbar, grid and export panel; unify page actions; use shared dialog.
- **Comprimir PDF**: shared intro/dropzone; remove duplicate empty card; keep preset radio group (shared styling with PDF export), result layout, and shared dialog.
- **Imagens para PDF**: trimmed intro; keep add area, required empty invitation and disabled generate button; unify item move/remove controls; keep result/download area.

## Risks / Trade-offs

- [Font path breaks under Vite base `/tools/`] → Use public assets with base-aware URLs/preload and verify dev + `npm run build` output loads the woff2.
- [Font FOIT/FOUT or extra bytes] → Single Latin subset woff2, `font-display: swap`, preload; fall back to system sans stack until loaded.
- [Menu disclosure accessibility regressions] → Button semantics with `aria-expanded`/`aria-controls`, Escape/outside close, current-page marking, keyboard walkthrough at desktop and mobile widths.
- [Removing empty cards conflicts with existing spec scenarios] → Keep Images-to-PDF empty invitation + disabled generation; dropzone itself is the empty state for PDF tools; confirm against all existing tool specs.
- [Shared CSS could regress dense tool layouts] → Keep page-specific layout styles local; centralize only shared control/copy patterns; run `svelte-check`, tests and a visual pass on all five tools in light/dark and mobile/desktop.
- [Destructive/ghost action styling contrast] → Reuse existing `--error`/`--text-2` tokens and verify focus-visible states in both themes.

## Migration Plan

UI-only change in one deploy; no data migration or storage format changes. If rollback is needed, revert the shell/home/UI commit; no persisted state is affected beyond existing theme storage.
