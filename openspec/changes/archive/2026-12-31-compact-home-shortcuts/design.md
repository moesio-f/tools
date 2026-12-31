## Context

`src/pages/Home.svelte` renders Favoritos and Usados recentemente with the same `toolCard` snippet used by the grouped menu, including blurb, card padding, and the sibling star button. The page already derives `favoriteTools` from `TOOLS` and `favorites.favorites`, and `recentTools` from `favorites.recents`; the store in `src/lib/state/favorites.svelte.ts` persists raw route lists. Tool metadata already carries `label`, `icon`, and `tint`. See `proposal.md` for motivation and the `tool-index` delta for required behavior.

## Goals / Non-Goals

**Goals:**
- Replace card grids in both shortcut sections with wrapping rows of chip links that occupy one or two thin lines.
- Apply the favorites-omitted-from-recents rule in the home page derivation without changing stored data.
- Keep the existing touch-target and reduced-motion conventions in `src/app.css`.

**Non-Goals:**
- Changing the `toolCard` snippet, group sections, search results, or the favorites store API.
- Introducing a shared UI component or new dependency for a layout used only on this page.
- Adding an unfavorite control to chips.

## Decisions

- **Chip markup as a second local snippet in `Home.svelte`.** Add a `shortcutChip(tool)` snippet beside `toolCard`. Each chip is an `<a>` with the tool's full `label`, a small tinted icon plate reusing `tool.tint` and `ToolIcon`, and pill styling (`rounded-full`, border, surface colors). Full `label` instead of `shortLabel` because `Comprimir` and `Imagens` are ambiguous outside their group. Alternative: extracting a reusable component — unnecessary for one page.
- **Inline heading on wide viewports, stacked on phones.** Each section uses a flex container that is column on mobile and a row with the heading, chips, and (for recents) the `Limpar` button on `sm:` and up. Chips wrap via `flex-wrap`, so no horizontal scrolling is introduced.
- **Touch targets match existing conventions.** Chips use `min-h-9` on desktop and `min-h-11` under the existing `max-sm` / `pointer: coarse` breakpoints, consistent with `GroupSwitcher.svelte` and `app.css`.
- **Link-only chips.** The current favorites requirement's toggle lives on the full group card; keeping chips as plain links avoids nested interactive elements and keeps each chip one touch target. Unfavoriting from a group card immediately makes the tool eligible for recents on the same reactive render.
- **Filter recents in the derived list only.** `recentTools` skips any tool whose route is in `favorites.favorites` after mapping recents to tools. `favorites.recents` and localStorage still hold every visit up to `MAX_RECENTS`, so unfavoriting reveals the tool in recents and clearing recents still removes the full history. Alternative: filtering inside `pushRecent`/store — rejected because favoriting later would leave favorites in recents storage and complicate clear semantics.

## Risks / Trade-offs

- [All recents are favorites, so the section and clear control are hidden] → Matches "no duplication" intent; recents age out via `MAX_RECENTS`, and `Limpar` reappears as soon as a non-favorite recent exists. No data is lost or left user-inaccessible beyond the hidden list itself.
- [Chips wrap to several rows with all 7 favorites on a 320px viewport] → Still far shorter than full cards; accepted.
- [Hidden state mismatch if favorites includes an unknown route] → Existing pre-filtering of `TOOLS` already ignores unknown routes, so filtering compares only valid routes.

## Migration Plan

Single UI change in `Home.svelte`; no stored-data migration. Existing favorites and recents keys remain readable. Rollback is reverting the page file.
