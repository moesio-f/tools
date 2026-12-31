## 1. Tool metadata and mobile nav planning

- [x] 1.1 Add `shortLabel` to each `GROUPS` entry in `src/lib/tools.ts` and a pure `planMobileNav(groups, maxGroups = 4)` helper returning visible and overflow groups.
- [x] 1.2 Add unit tests in `src/lib/tools.test.ts` covering four groups (no overflow), more than four groups (first three visible, rest in overflow, order preserved), and an empty group list.
- [x] 1.3 Verify `npm test -- src/lib/tools.test.ts` passes.

## 2. Group-driven mobile bottom navigation

- [x] 2.1 Create `src/lib/ui/MobileNav.svelte` rendering Início plus visible group tabs with short labels, full accessible names, active state from the current route's tool group, and the fixed five-slot layout.
- [x] 2.2 Add the "Mais" overflow control and Skeleton Dialog/Portal sheet listing overflow groups and their tool links; mark "Mais" current for hidden-group pages and close the sheet after navigation.
- [x] 2.3 Replace the hard-coded mobile bottom nav in `src/App.svelte` with `MobileNav`, removing unused imports.

## 3. Texto group switcher

- [x] 3.1 Generalize `src/lib/ui/GroupSwitcher.svelte` to derive the current tool's group and render that group's tools using the group label for `aria-label` (Documentos behavior unchanged).
- [x] 3.2 Add `GroupSwitcher` to `src/pages/Qr.svelte` and `src/pages/Base64.svelte` directly after each page header.

## 4. Home card favorite control

- [x] 4.1 Remove the trailing chevron markup and unused `ChevronRight` import from `src/pages/Home.svelte`.
- [x] 4.2 Reserve trailing space on the card link for the favorite button on mobile row cards and the desktop featured card; center the star on phone rows and keep top-right placement on wider layouts.

## 5. Shared bottom chrome offsets

- [x] 5.1 Define shared mobile nav and action-bar offset variables in `src/app.css` and use them for the shell's bottom content padding and bottom nav clearance.
- [x] 5.2 Replace the repeated `74px` action-bar offsets and page bottom reserves in `Qr.svelte`, `Pdf.svelte`, `PdfCompress.svelte`, and `ImagesToPdf.svelte` with the shared variables.

## 6. QR mobile action and empty padding

- [x] 6.1 Fix the QR "Baixar PNG" fixed button sizing so it stays within the viewport (drop the conflicting full width on mobile or match the Documentos action-bar wrapper pattern).
- [x] 6.2 Apply the QR grid bottom reserve only while a preview exists.

## 7. Toast placement and breakpoint alignment

- [x] 7.1 Move the mobile toast host in `src/App.svelte` below the sticky header below `md`, and keep the bottom-right placement from `md` upward.
- [x] 7.2 Ensure shell-owned responsive rules use the `md` breakpoint consistently while content compaction stays on `sm`.

## 8. Touch targets and mobile fields

- [x] 8.1 Enforce 44px minimum touch targets on small or coarse-pointer viewports for Cron example buttons, the toast close control, `Segmented` items, and `GroupSwitcher` items.
- [x] 8.2 Raise editable field text to at least 16px on small or coarse-pointer viewports and remove explicit smaller text classes from editable inputs/textareas while leaving the Cron signature input untouched.
- [x] 8.3 Stack HTTP requester header key/value rows full-width on phone viewports, keeping the side-by-side row and inline remove button from `sm` upward.

## 9. Verification

- [x] 9.1 Run `npm run check`, `npm test`, and `npm run build` and confirm all pass.
- [x] 9.2 Manually verify the 412x915 phone viewport: favorite control clears card text on all layouts, bottom nav shows all four groups with Texto active on QR/Base64, Texto switcher navigates, QR Baixar PNG is fully visible only with preview, toasts clear bottom bars, and Cron examples/toast close are 44px.
- [x] 9.3 Manually verify desktop and a coarse-pointer tablet viewport: sidebar unchanged, featured card favorite does not overlap, fields/toasts unchanged, and HTTP header rows stay side-by-side on wide screens.
