## Context

See proposal.md for motivation. Constraints from the codebase: hand-written
CSS custom properties in `src/app.css` (`light-dark()` tokens) plus scoped
per-component styles; no CSS framework; Svelte 5 runes; hash router in
`src/lib/state/router.svelte.ts`; tools listed in `src/lib/tools.ts`;
header disclosure menu in `src/App.svelte`. Hard rules that stay: local-only
execution, self-hosted Archivo, 44px touch targets, inline feedback (no
toasts), Brazilian Portuguese UI copy.

## Goals / Non-Goals

**Goals:**
- One token/layout foundation that restyles every page by changing shared
  values first, per-page styles second.
- Grouped IA (Documentos / Texto) rendered from one tool list, so nav, home,
  and the Documentos switcher can never disagree.
- Documentos pages share one visual kit and one step flow, so the suite is
  learned once.
- Primary actions reachable while scrolling long item grids (sticky
  inspector on desktop, bottom action bar on mobile).

**Non-Goals:**
- No behavior, handler, copy (beyond group/short labels), route, or
  dependency changes. No merging of tools. No dark-mode-specific layout.

## Decisions

- **Tokens first, then shell, then pages.** New `app.css` tokens for color
  (warm paper light palette, derived dark), elevation (3 tinted shadows),
  radius scale, spacing scale, and type scale. Pages inherit most of the
  rework; per-page `<style>` keeps only layout. Alternative (per-page
  rewrites first) was rejected: shared values would drift immediately.
- **Grouped navigation at three breakpoints.** Desktop ≥1024px: sidebar
  with group micro-labels (Documentos, Texto), tool links with tinted icon
  plates, theme/GitHub/privacy note pinned at the bottom. Tablet
  768–1023px: icon rail with the same links. Mobile <768px: slim sticky
  top bar (brand + theme) plus a 4-item bottom nav; "Documentos" targets
  the first Documentos tool (Editor de PDF) and is marked current on any
  Documentos route. Flat 6-item mobile nav was rejected as crowded and
  against the simplicity goal; it is viable only because of the switcher.
- **Documentos switcher pills** on the three Documentos pages, generated
  from the same group data. This is existing navigation restyled, and is
  the discoverability mitigation for the grouped mobile nav.
- **Same-element sticky actions.** On mobile, the existing primary button
  element (Exportar/Gerar PDF/Comprimir/Baixar PNG) is CSS-positioned into
  a bottom bar above the bottom nav (with `env(safe-area-inset-bottom)`
  clearance and matching content padding); on desktop it sits in a sticky
  inspector. No duplicated buttons or handlers; tab order still follows
  the DOM. Alternative (a second mobile-only button) was rejected to avoid
  two tab stops for one action.
- **Shared Documentos kit as CSS classes + one preset component.** Stage,
  document plate, item cards, option cards, result panel, and step
  indicator become shared styles; the duplicated preset markup in the
  Editor and Compressor becomes one small component fed by the existing
  `src/lib/pdf/presets.ts`. Extraction is limited to presentation.
- **Item actions: visible labels on larger viewports, icon-only ≤640px /
  coarse pointers** (44px targets, full wording in `aria-label`/`title`,
  Remover keeps error styling). Chosen over permanent icon-only (fails
  scanability on desktop) and permanent full text (wraps badly in mobile
  item cards). Requires amending the ui-foundations wording requirement.
- **Light-first, dark derived.** Light palette is designed (paper
  `#F4F3EF`, ink `#171A21` primaries, per-tool tints); dark values are
  desaturated counterparts under the existing `light-dark()` tokens.
  Per-tool tints decorate icon plates only — meaning always carried by
  icon + label, never color alone.
- **Unified breakpoints:** 640px (small/touch), 768px (shell/below-rail),
  1024px (sidebar). Replaces today's 520/640/720 mix.

## Risks / Trade-offs

- [Three fixed layers on mobile: top bar, action bar, bottom nav, plus the
  dialog at z-20] → Explicit z-index scale in tokens; QA matrix includes
  dialog-open and result states at 360px; content bottom padding equals
  bars + safe-area.
- [Documentos siblings hidden behind the grouped mobile nav] → Switcher
  pills render above the fold on every Documentos page; QA checks first
  viewport at 360px.
- [Per-tool tints fail contrast in one theme] → Tints apply to plates/
  backgrounds with ink icons/text; verify contrast in both themes during
  QA, adjust token values only.
- [Global token change lands everywhere at once] → Stage rollout
  (tokens → shell → home → Texto pages → Documentos kit); each stage is
  independently revertible since no data or logic changes.

## Migration Plan

1. Token + shared-class foundation in `app.css`.
2. Group/presentation fields in `tools.ts`; shell + nav in `App.svelte`.
3. Home grouped sections; Texto pages (QR sticky preview, Base64 panes).
4. Documentos kit: step indicator, preset component, unified item cards,
   inspectors/bottom bars; dialog bottom-sheet on mobile.
5. QA matrix screenshots (360/768/1280 × light/dark × empty/loaded/result)
   and `check`/`test`/`build` green.
Rollback: revert the change's commits per stage; no persisted data,
localStorage keys, or routes change.
