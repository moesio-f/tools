## Why

A 412×915 mobile review found the favorite star overlapping the card chevron, a bottom nav that exposes only 4 of 7 tools, and the QR "Baixar PNG" button clipped. A follow-up audit found related mobile defects: toasts covering bottom bars, touch targets under 44px, inputs that zoom on iOS, mismatched shell/content breakpoints, duplicated bottom offsets, cramped HTTP header fields and leftover QR padding.

## What Changes

- Replace the hard-coded mobile bottom nav with a 5-slot bar generated from `GROUPS`: Início plus one tab per group with short labels, active on any tool in that group. When groups exceed 4, the last slot becomes "Mais", opening a sheet that lists the hidden groups and their tools. No horizontal scrolling.
- Add the group switcher to the Texto tools (QR code and Base64), matching the Documentos switcher.
- Remove the chevron from tool cards and reserve trailing space for the favorite control so it never overlaps text or navigation on any card layout.
- Make the QR mobile "Baixar PNG" action fit within the viewport and drop the reserved bottom padding when no preview exists.
- Position toasts above the bottom nav and action bars instead of covering them.
- Enforce 44px touch targets on Cron examples, the toast close control, and segmented/group-switcher controls on coarse pointers.
- Use 16px field text on small or coarse-pointer viewports to prevent iOS focus zoom.
- Align shell-owned breakpoints at `md`, centralize bottom-chrome offsets in one CSS variable, and stack HTTP header key/value fields on phones.

## Capabilities

### New Capabilities

None; this is a UI rework of existing capabilities.

### Modified Capabilities

- `tool-index`: mobile bottom navigation mirrors the tool groups with a "Mais" overflow sheet, Texto gets a group switcher, and the favorite control no longer collides with card content.
- `ui-foundations`: toast placement, touch-target coverage, mobile field sizing, shell breakpoint and bottom-offset consistency, stacked HTTP header rows, and the QR mobile download action staying fully visible.

## Non-goals

- No new tools or capabilities, no new dependencies, no backend, accounts or tracking.
- No changes to PDF, QR or HTTP tool logic beyond layout and responsive presentation.
- No dark theme and no visual regression test tooling.
- No redesign of the desktop sidebar or Documentos page flows.

## Impact

- `src/App.svelte` shell, mobile bottom nav, overflow sheet and toast host.
- `src/lib/tools.ts` group short labels; `src/lib/ui/` segmented control, group switcher and new mobile nav/sheet markup.
- `src/pages/Home.svelte`, `Qr.svelte`, `HttpRequester.svelte`, `Cron.svelte`.
- `src/app.css` field sizing and shared bottom-chrome offsets.
