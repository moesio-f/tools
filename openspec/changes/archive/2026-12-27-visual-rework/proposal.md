## Why

The interface is a flat, minimal form layout: one surface color, no elevation,
hidden navigation, and five unrelated-looking tool pages. Users must re-learn
each page, and switching tools costs an extra tap via a disclosure menu.
A complete visual rework — grouped tools, a shared Documentos suite design,
and layouts designed for the main action of each page — makes the app feel
like one worked-out product without changing what any tool does.

## What Changes

- **BREAKING (spec-level):** Replace the header disclosure menu with grouped
  navigation: a labeled sidebar on desktop, an icon rail on tablet, and a
  4-item bottom nav on mobile (Início, Documentos, QR code, Base64).
- Group the five tools into two groups everywhere they are listed:
  **Documentos** (Editor de PDF, Comprimir PDF, Imagens para PDF) and
  **Texto** (QR code, Base64). Home becomes two grouped sections.
- Add a Documentos switcher pill row at the top of the three Documentos
  pages, linking the existing sibling tools.
- Introduce a shared Documentos visual kit: dropzone stage, document plate,
  item-card anatomy, preset option cards, sticky inspector (desktop) /
  bottom action bar (mobile), and a unified result panel. The three
  Documentos pages adopt a common 3-step visual flow
  (Adicionar → Organizar/Configurar → Exportar/Gerar/Baixar).
- Restyle the shell and every page: warm light-first palette, ink primary
  buttons, per-tool icon tints, elevation and spacing/type scales, unified
  breakpoints, denser 2-column item grids on mobile. Dark mode reuses the
  same tokens at reduced saturation.
- On small viewports, document item actions become icon-only (44px) with
  full wording kept in `aria-label`/`title`; desktop keeps visible labels.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `tool-index`: navigation model (grouped sidebar/rail/bottom nav replaces
  the disclosure menu), home page (grouped sections replace the flat grid),
  grouping and short labels for tools.
- `ui-foundations`: elevation/type/spacing scales, per-tool tints, sticky
  inspector and bottom action-bar placement, icon-only item actions on
  small viewports, unified Documentos kit and step flow.

## Impact

- `src/app.css` (tokens, shared kit classes), `src/App.svelte` (shell/nav),
  `src/lib/tools.ts` (group, short label, tint per tool — presentation data
  only), `src/pages/*.svelte` (layout/styles; markup moves only).
- No new dependencies, routes, copy, or tool logic; all handlers, states,
  and specs for tool behavior are unchanged.
- Verification: `npm run check`, `npm test`, `npm run build`, plus a
  screenshot QA matrix (360/768/1280px × light/dark × empty/loaded/result).

## Non-goals

- No new tools, features, merging of tools, accounts, or network calls.
- No copy changes beyond group names and short navigation labels.
- No CSS-framework or icon-library dependency; keep hand-written CSS and
  the existing Archivo + inline SVG icons.
- Dark mode gets token-level tuning only — no separate dark layout.
