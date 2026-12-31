## Context

See proposal.md for motivation. The app shell is one hand-written component (`src/App.svelte`) with a desktop sidebar and a mobile bottom bar of four hard-coded links. Tool metadata lives in `src/lib/tools.ts` (`GROUPS`, `TOOLS`). Cards are rendered from `src/pages/Home.svelte`; mobile bottom actions are fixed elements repeated in `Qr.svelte` and the three Documentos pages with a `74px + env(safe-area-inset-bottom)` bottom offset. Bottom navigation is 65px tall including padding and border. Styling is Tailwind v4 utilities plus a small `src/app.css` base layer; Skeleton Dialog/Portal is already used by `ConfirmDialog.svelte`.

## Goals / Non-Goals

**Goals:**

- One source for the mobile bottom nav, driven by `GROUPS`, capped at five slots.
- Touch, font, toast and bottom-offset rules shared across pages instead of page-local fixes.
- Keep all existing spec behavior for home, routing, favorites, QR generation and PDF flows.

**Non-Goals:**

- No new Svelte components library, router change, or dependency.
- No changes to QR/PDF/HTTP logic or persistence format.
- No redesign of the desktop sidebar or the Documentos step flows.

## Decisions

### Group-driven five-slot mobile nav with overflow sheet

Add a `shortLabel` to each `GROUPS` entry (`Documentos` → `Docs`, `Texto` → `Texto`, `Rede` → `Rede`, `Desenvolvimento` → `Dev`) while keeping the full label for headings, sidebar, and accessible names. Add a pure helper in `src/lib/tools.ts`, e.g. `planMobileNav(groups, maxGroups = 4)`, returning visible groups and overflow groups; test it in `tools.test.ts`. The bottom bar renders Início plus visible group tabs; with more than four groups the last slot becomes `Mais` and the visible list is the first three groups. This keeps existing tabs stable when new groups append to `GROUPS`.

Extract the bar into a new `src/lib/ui/MobileNav.svelte` and reuse Skeleton `Dialog` + `Portal` (same pattern as `ConfirmDialog.svelte`) for the `Mais` sheet, with a labelled heading and links to the overflow groups' tools. Close the sheet after navigation or open-state change. Resolve the active group from `TOOLS.find((tool) => tool.route === router.route)?.group`; `Mais` is active when the active group is in the overflow list. No horizontal scroll: hidden items behind an explicit control are discoverable and keep 44px targets.

Alternative considered: a horizontally scrollable row. Rejected because a clipped tab shows no affordance, swipe competes with page gestures, and every additional group makes discovery worse. A full "all tools" sheet was also considered; the Home page already provides the full menu and search, so the overflow sheet only lists hidden groups.

### Texto switcher via generalized `GroupSwitcher`

`GroupSwitcher.svelte` currently hard-codes the `documentos` group. Derive the group from the current route (`TOOLS.find(...).group`) and render that group's tools; use it on QR code and Base64 right after their page header, matching the Documentos placement. Single-tool groups do not render it. `aria-label` uses the group's full label.

### Favorite control without a chevron

Remove the decorative `ChevronRight` from `Home.svelte` cards and its unused import. Keep the star as an absolutely positioned button but give the card link right padding that reserves the star's lane on both mobile row cards and the desktop featured card. Center the star vertically on phone row cards and keep it at the top-right on wider layouts. The star's 44px mobile target no longer shares space with anything.

### Shared bottom-chrome offsets and QR download fit

Define mobile chrome measurements once in `src/app.css`, e.g. `--mobile-nav-height: 65px` and `--mobile-action-bottom: calc(65px + 9px + env(safe-area-inset-bottom))`, and use them for bottom nav clearance, page bottom padding, fixed action bars and toasts. Replace the repeated `bottom-[calc(74px+env(safe-area-inset-bottom))]` and `pb-[76px]`/`pb-[84px]` page values in `Qr.svelte`, `Pdf.svelte`, `PdfCompress.svelte`, and `ImagesToPdf.svelte`.

The QR button is fixed with `left-4 right-4` and `w-full`; at phone widths `w-full` forces 100vw width so the right edge is clipped. Give it `max-md:w-auto` (or move it inside a fixed wrapper with an inner `flex-1` button like the PDF bars) so both insets determine its width. Apply the grid's bottom reserve only when `hasPreview` is true.

### Toast switches to the top on mobile

The toast host currently uses `bottom-20` below 640px and `sm:bottom-4` above, while the bottom nav exists below 768px and action bars sit between 74px and ~146px. Move the mobile toast host to just below the sticky header (top offset using the header height) below `md`, and keep bottom-right from `md` upward. Top placement on phones clears the bottom nav and every bottom action bar without per-page height detection. Alternative considered: compute a bottom offset from whether the current page has an action bar; rejected as page coupling for a transient element.

### Shared 44px touch targets and 16px mobile fields

Add the existing `[@media(pointer:coarse)]:min-h-11` pattern to `Segmented.svelte` and `GroupSwitcher.svelte`, make Cron example buttons `min-h-11` on small/coarse viewports, and raise the toast close control to `size-11` on small/coarse viewports. Keep desktop compact sizes via `sm:`/pointer overrides.

Raise editable field font size to 16px via a small/coarse media override, and remove explicit smaller text classes from editable fields that would win over it (`Base64.svelte` textareas use `text-sm`, `HttpRequester.svelte` body uses `text-[13px]`, OCR etc.). The Cron expression input keeps its `clamp(20px, 4.5vw, 28px)` size, which is already above 16px. Do not change the global body copy size.

### HTTP header rows stack on phones

Change the header-row container from wrapping flex to a vertical stack below `sm`: key input, value input, and remove button on separate rows (or remove button aligned to the end); use full-width inputs. Keep the side-by-side row and inline remove button on `sm` and above.

## Risks / Trade-offs

- [Five tabs with short labels lose the full group names on the bar] → `aria-label` and the sheet keep full names; `Docs`/`Dev` are common Portuguese abbreviations. Verify label fit at 320px and 412px manually.
- [Tap target growth makes cards/controls taller on touch tablets] → All growth is gated by small-width or `pointer: coarse`, so mouse desktops keep the compact layout.
- [Toast at top may briefly cover page headings] → It clears interactive bottom chrome and auto-dismisses; toasts already have a close control. If it proves intrusive, a later offset-variable approach can move it without changing the spec.
- [Automated tests cannot verify CSS layout] → Keep the nav planning helper covered by Vitest and verify the 412×915 phone viewport manually, plus a touch-emulated wide viewport for the coarse-pointer targets.
