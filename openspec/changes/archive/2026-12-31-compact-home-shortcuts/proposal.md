## Why

The Favoritos and Usados recentemente sections reuse the full tool card, so a user with several favorites and recents wades through up to a dozen large cards (with descriptions and star buttons) before reaching the grouped menu. Both sections are shortcuts; they should read as shortcuts, not as a second copy of the menu.

## What Changes

- Replace the full cards in the Favoritos and Usados recentemente sections with compact, self-contained chip links: a small tinted icon and the tool's full name, wrapping in a row.
- Share the heading line with the chips on wide viewports; stack heading above chips on phone-sized viewports.
- Keep chips as links only. Unfavoriting stays on the full group cards below; chips carry no unfavorite button.
- Exclude tools already shown in Favoritos from Usados recentemente, so a favorite does not appear twice. Underlying recents storage still records every visit, so unfavoriting a recently used tool makes it reappear in recents.
- Keep the "Limpar" control in the Usados recentemente heading row; clearing still empties stored recents and leaves favorites untouched. The section still hides when no non-favorite recents remain.
- Keep group section cards, search behavior, persistence format, and recents cap unchanged.

## Non-goals

- Redesigning the group section cards or the featured first Documentos card.
- Adding an unfavorite control to compact chips.
- Changing stored favorites/recents keys, shape, or `MAX_RECENTS`.
- Combining the two sections or adding a new "Atalhos" concept.
- Adding dependencies or changing tool metadata.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tool-index`: the Favorites and recents requirement changes how both sections render (compact chip links instead of full cards) and that Usados recentemente omits tools present in Favoritos.

## Impact

- `src/pages/Home.svelte`: compact chip markup and a shared compact-chip snippet used by both sections; derived recent list filters out favorite routes.
- No changes to `src/lib/state/favorites*`, routing, specs of individual tools, or dependencies.
