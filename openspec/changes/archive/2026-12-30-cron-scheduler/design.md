## Context

One static Svelte 5 SPA. Each tool is a thin page in `src/pages/` over pure functions in `src/lib/<tool>/` with colocated Vitest tests; `src/lib/tools.ts` (groups + entries) drives home and sidebar, `src/lib/state/router.svelte.ts` does hash routing (`parseHash` already splits on `?`), and `src/lib/clipboard.ts` is the shared copy helper. See proposal.md for motivation and specs/cron-scheduler/spec.md for behavior.

## Goals / Non-Goals

**Goals:**
- One pure module set with a single source of truth: per-field `Set<number>` values. Parser (text -> sets), generator (sets -> canonical text), describer (sets -> pt-BR sentence), and next-runs (sets + now -> dates) all derive from the same sets, so the text input, chips, presets, description, and URL can never disagree.
- Hand-rolled, no new dependency (repo rule).

**Non-Goals:**
- Quartz/systemd dialects, timezone picker, persistence beyond the URL hash (see proposal Non-goals).

## Decisions

**Sets as the core model.** Every operator (`*`, lists, ranges, steps, names, `@aliases`) expands to a `Set<number>` per field at parse time; day-of-week 7 normalizes to 0. Generation is the inverse compression: full set -> `*`; contiguous run -> `a-b`; arithmetic progression with 3+ values -> `a-b/n`, or `*/n` when it starts at the field minimum and reaches the maximum step alignment; otherwise an explicit list. Two values never compress to a step (ambiguous vs list). Alternative considered: per-field mode selectors (Todos/A cada/Intervalo/Lista) — rejected because mode detection from typed text is ambiguous and duplicates state the sets already hold.

**Next runs by field-wise advancement, not minute scanning.** Start from `now` truncated to the minute plus one minute, then repeatedly advance the smallest mismatching field (month, then day, then hour, then minute) and reset smaller fields to their minimums, up to a 5-year horizon. This finds Feb 29 in milliseconds where minute-stepping needs up to ~2.6M iterations. Day matching uses the classic rule: if both dom and dow are restricted (not `*`), either match fires; otherwise both must match. Dates are local `Date` objects, so DST is handled by the platform. `now` is a parameter (not read internally) so tests are deterministic.

**Description generated from sets, with the OR rule spelled out.** The describer collapses full sets to "every" phrasing, contiguous sets to ranges, and step sets to "a cada N"; when `@aliases` was used the alias text is shown too. When both dom and dow are restricted it appends the either/or clause — the single most-misunderstood cron behavior. Alternatives considered: `cronstrue` for wording — rejected because a dependency would still need overriding for the OR clause and pt-BR output quality would be library-controlled.

**Chips are set toggles; last value locked.** Toggling a chip updates the set and regenerates text. Deselecting a field's last chip is disabled (sets are never empty, mirroring the parser invariant). Minute chips are a wrapping 0-59 grid; month/weekday chips carry pt-BR labels.

**URL sync via `history.replaceState`.** The page writes `#/cron?expr=<encodeURIComponent>` on change with `replaceState`, so typing does not spam history and does not fire `hashchange` (the router ignores the `?` part anyway). On load, the page reads `expr` from `location.hash`; presets and builder write through the same path. An undecodable or invalid `expr` lands in the input with its inline error.

**New Desenvolvimento group.** Added to `GROUPS`/`ToolGroup` in `tools.ts`; sidebar and home render it automatically. `Home.svelte` special-cases `texto` (pair grid) and `documentos` (featured card); Desenvolvimento uses the default 3-column grid, no style changes expected beyond verifying. Mobile bottom bar intentionally unchanged (4 destinations per tool-index spec).

## Risks / Trade-offs

- [Description wording for stepped ranges reads awkwardly in pt-BR] -> Keep phrasing simple ("a cada 2 horas, das 9h às 17h"); cover main shapes with unit tests, accept imperfect prose for exotic combos.
- [DOM 29-31 sets produce next runs that skip short months] -> Correct cron behavior; the field-wise search naturally lands on the next valid month. Impossible combos (Apr 31) exhaust the 5-year horizon and report "no upcoming run".
- [60 minute chips + 31 dom chips make a long mobile page] -> Chip grids wrap; sections stack. Collapsible sections are an open question below, deferrable without spec changes.
- [DST gap times (02:30 on spring-forward day) never match locally] -> Matches how local cron behaves; platform `Date` arithmetic decides, tests pin a fixed tz-independent case only for non-DST dates.

## Migration Plan

Static site: merge to `main` triggers the existing GitHub Pages deploy. Rollback is a revert; no data migration (no stored state).

## Open Questions

- Collapsible chip sections on mobile vs always-expanded stacking (page-level, decide during implementation against the real layout).
- Exact preset list beyond the six required (e.g. "every 2 hours") — presets are data, adjustable without spec changes.
