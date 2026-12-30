## Why

Cron expressions are unreadable to most people and easy to get wrong, especially the day-of-month/day-of-week OR rule. Users currently need an external site and paste schedules into a third party. This repo can offer the same decode-and-build flow locally, in Portuguese, with no data leaving the device.

## What Changes

- New **Cron** tool (`#cron`): type or paste a classic 5-field cron expression and get a live Brazilian Portuguese description plus the next 5 execution times in the browser timezone.
- Visual builder: per-field toggle chips (minute 0-59, hour 0-23, day-of-month 1-31, month 1-12, day-of-week 0-6) kept in two-way sync with the expression text via canonical compression.
- Preset chips for common schedules (every minute, hourly, daily at midnight, weekday mornings, weekends, first of the month).
- Supported syntax: `*`, lists, ranges, steps, `JAN`-`DEC` / `SUN`-`SAT` names, and `@hourly`/`@daily`/`@weekly`/`@monthly`/`@yearly` aliases.
- Expression synced to the URL hash (`#/cron?expr=...`) so links are shareable; loading a shared link pre-fills the tool.
- New **Desenvolvimento** home/sidebar group containing Cron; mobile bottom bar unchanged.
- No new dependency: hand-rolled pure TypeScript in `src/lib/cron/` with unit tests, following the Base64 tool's pattern. Page at `src/pages/Cron.svelte`, entry in the home index.

## Capabilities

### New Capabilities
- `cron-scheduler`: parsing, pt-BR description, next-run calculation, chip builder with canonical generation, presets, and URL sync for classic 5-field cron expressions.

### Modified Capabilities
- `tool-index`: adds the Desenvolvimento group (home sections, sidebar headings) and the `#cron` route; bottom bar unchanged.

## Impact

- New files: `src/lib/cron/*.ts` + tests, `src/pages/Cron.svelte`, `openspec/specs/cron-scheduler/spec.md` (via delta).
- Edited: `src/lib/tools.ts` (new group + entry), `src/lib/state/router.svelte.ts` (route), `src/lib/ui/ToolIcon.svelte` (clock icon), `src/App.svelte` (page branch), `README.md` (tool list).
- No backend, no network, no new dependency.

## Non-goals

- Quartz 6/7-field expressions (seconds, year, `?`) and systemd `OnCalendar` syntax.
- UTC/timezone picker; next runs use the browser timezone only.
- Saving schedules, accounts, or any persistence beyond the URL hash.
- Adding Cron to the mobile bottom bar.
