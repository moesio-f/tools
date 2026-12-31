## 1. Compact shortcut chips

- [x] 1.1 Add a `shortcutChip` snippet in `src/pages/Home.svelte`: a pill link with the small tinted icon plate (`tool.tint` + `ToolIcon`), the tool's full `label`, `rounded-full` styling, `min-h-9` normally, and `min-h-11` under `max-sm` / `pointer: coarse`
- [x] 1.2 Replace the Favoritos card grid with a wrapping chip row; make the section heading share a line with the chips on `sm:` and up, stacked below
- [x] 1.3 Replace the Usados recentemente card grid with the same chip row; place the existing `Limpar` control at the end of the heading row on wide viewports and stack it without losing its accessible name on phones

## 2. Recents omit favorites

- [x] 2.1 Update the `recentTools` derived list in `Home.svelte` to skip tools whose route is in `favorites.favorites` after mapping; leave `favorites.recents` and the store untouched
- [x] 2.2 Confirm the Usados recentemente section and `Limpar` control hide when no non-favorite recents remain, and that unfavoriting a recent tool from a group card reveals it in recents

## 3. Verify

- [x] 3.1 Run `npm run check` and `npm test`
- [x] 3.2 Manually check desktop and phone-sized viewports: chip layout and wrapping, 44px mobile chip height, inline heading on desktop, clear-recents behavior, and grouped cards unchanged
