## 1. Companion logging

- [x] 1.1 Add logger/formatter/redaction helpers to `companion/companion.mjs` (colored when TTY, plain otherwise; redact sensitive headers by default, `COMPANION_LOG_FULL=1` opt-in; `COMPANION_DEBUG=1` verbose headers + body excerpt)
- [x] 1.2 Log each request (including preflights, rejections, invalid targets) with method, target, origin, status, duration, and response summary; log upstream error causes on 502 and client disconnects
- [x] 1.3 Add `GET /health` endpoint with the same origin allowlist, no upstream call
- [x] 1.4 Add startup banner with absent-request hint and logging options
- [x] 1.5 Extend `companion/companion.test.mjs` to cover log lines, preflights, rejections, error cause, disconnect, redaction, full/verbose options, and `/health`

## 2. Page failure diagnostics

- [x] 2.1 Show the underlying fetch error message and loopback-network permission state (when exposed) in the failure panel of `src/pages/HttpRequester.svelte`
- [x] 2.2 Add "Testar companion" action that requests `/health` on the template's origin and reports reachability, with Portuguese labels
- [x] 2.3 Run `npm test` and `npm run check` to verify
