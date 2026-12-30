## 1. Parser

- [x] 1.1 Implement `src/lib/cron/parse.ts`: field definitions (ranges), `FieldSets` type, `parseExpression` returning `{ ok: true, sets, restricted } | { ok: false, error }` with pt-BR errors naming the field/value; supports `*`, lists, ranges, steps, `JAN`-`DEC`/`SUN`-`SAT` names (7 -> 0 for Sunday), and `@hourly`/`@daily`/`@midnight`/`@weekly`/`@monthly`/`@yearly`/`@annually` aliases
- [x] 1.2 Add `src/lib/cron/parse.test.ts` covering steps/ranges/lists/names/aliases, Sunday-as-7, wrong field count, out-of-range value, and zero step

## 2. Canonical generation and presets

- [x] 2.1 Implement `src/lib/cron/generate.ts`: `generateExpression(sets)` with canonical compression (full -> `*`, contiguous -> `a-b`, 3+ arithmetic progression -> `a-b/n` or `*/n`, else explicit list; Sunday as `0`)
- [x] 2.2 Add `src/lib/cron/generate.test.ts` covering each compression shape, the 2-value list fallback, round-trip parse(generate(sets)) === sets, and Sunday generation
- [x] 2.3 Implement presets in `src/lib/cron/presets.ts` (every minute, hourly, daily midnight, weekday 09:00, weekends, first of month) as field sets with pt-BR labels, plus tests in `src/lib/cron/presets.test.ts`

## 3. Description and next runs

- [x] 3.1 Implement `src/lib/cron/describe.ts`: pt-BR one-sentence description from sets, collapsing full/step/range sets, Portuguese weekday/month names, and the explicit either/or clause when dom and dow are both restricted
- [x] 3.2 Add `src/lib/cron/describe.test.ts` covering every-minute, weekday morning, named months, stepped ranges, and the dom/dow OR scenario
- [x] 3.3 Implement `src/lib/cron/next.ts`: `nextRuns(sets, restricted, now, count)` using field-wise advancement in local time, classic dom/dow OR matching, strictly after `now`, 5-year horizon returning fewer than `count` when nothing matches
- [x] 3.4 Add `src/lib/cron/next.test.ts` with injected `now` covering the `*/15` sequence, leap day, impossible date (Apr 31 -> empty), dom/dow OR firing, and month-boundary rollover

## 4. Page and wiring

- [x] 4.1 Create `src/pages/Cron.svelte`: expression input with inline error, description, next-5 list, preset chips, chip grids per field (minute 0-59, hour 0-23, dom 1-31, month/weekday with pt-BR labels, last selected chip locked), copy button via `src/lib/clipboard.ts`, and live URL sync (`history.replaceState` with `#/cron?expr=...`, read on load)
- [x] 4.2 Wire the tool in: `Desenvolvimento` group + entry in `src/lib/tools.ts`, `'cron'` in `src/lib/state/router.svelte.ts` ROUTES, clock icon in `src/lib/ui/ToolIcon.svelte`, page branch in `src/App.svelte`
- [x] 4.3 Add Cron to the tool list in `README.md` under a Desenvolvimento heading

## 5. Verification

- [x] 5.1 Run `npm test`, `npm run check`, and `npm run build`; fix failures
- [x] 5.2 Manual check in `npm run dev`: typed expr, chips both directions, presets, shared-link pre-fill, invalid input recovery, mobile layout of chip sections, light/dark theme
- [x] 5.3 Run `openspec validate cron-scheduler` and commit (docs included in the change commit per repo convention)
