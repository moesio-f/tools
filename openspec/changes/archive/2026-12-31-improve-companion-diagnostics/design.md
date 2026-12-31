## Context

See proposal.md - Why. The companion is a single zero-dependency Node file (`companion/companion.mjs`) with `createCompanion(fetchImpl)` injectable for tests. The page (`src/pages/HttpRequester.svelte`) catches fetch failures and shows one generic Portuguese panel; the failure reason is discarded.

## Goals / Non-Goals

**Goals:**
- Make the companion's view of each request visible in stdout: arrivals, preflights, rejections, upstream results, upstream error causes, and client disconnects.
- Keep logs readable by default and unredacted/verbose only on explicit opt-in.
- Let the page distinguish "browser blocked before reaching companion" from "companion reached but upstream failed" via `/health` and the surfaced error/permission state.

**Non-Goals:**
- Changing the forwarding, origin allowlist, or CORS response behavior.
- Log files, log rotation, or remote log shipping.
- Request bodies in the default log.

## Decisions

- **Logger injected into `createCompanion`**: add a second optional parameter (defaulting to console-based logger) and a small pure formatter/redactor exported for unit tests. Tests capture log lines without spawning processes; colors are disabled when `!process.stdout.isTTY`. Alternative: monkeypatching `console.log` — rejected because it leaks into other tests.
- **ANSI colors via inline constants**: no dependency for ~10 escape codes. Alternative: chalk/picocolors — rejected per no-new-dependency rule.
- **Redaction applied in the formatter only**: forwarding still uses original headers. Masked value `***` keeps header presence visible.
- **Options via environment variables**: `COMPANION_LOG_FULL=1` disables redaction and prints request headers unredacted, `COMPANION_DEBUG=1` enables verbose request/response headers and body excerpt. Environment matches existing `PORT`; no CLI arg parsing needed.
- **Body excerpt**: first 512 bytes of response body captured by tee-ing chunks, decoded as UTF-8 only in verbose mode; forwarding stays streaming otherwise.
- **Disconnect detection**: listen for `res`'s `close` event when `!res.writableEnded` and log elapsed time; use an aborted upstream `AbortSignal` so the upstream fetch stops.
- **`/health`**: checked before target parsing; same origin check as other endpoints; returns `{ ok: true }`. Page derives it via `new URL(template)` origin plus `/health` — the template itself may contain `{url}` in its query, so only origin is reused.
- **Permission state**: `navigator.permissions.query({ name: 'loopback-network' })` wrapped in try/catch (unsupported name/API), shown when it resolves; never blocks sending.
- **Page fetch error**: show `error.message` when `error instanceof Error`.

## Risks / Trade-offs

- [Chrome permission name varies by version] → query `loopback-network` defensively; fall back to showing only the error message.
- [Verbose body capture changes streaming memory] → cap excerpt at 512 bytes, still stream chunks onward.
- [Logs can contain URLs with tokens] → default only redacts headers per user choice; README/banner notes the full option prints everything.

## Migration Plan

No data migration. Existing companion behavior unchanged; page additions are additive. Rollback is reverting the commit.

## Open Questions

None blocking.
