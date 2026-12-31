## Why

When a request through the local companion fails, the page only says "Não foi possível ler a resposta" and the companion prints nothing after its startup banner. A plain GET that fails in the page while working from the address bar leaves the user unable to tell whether the browser blocked the request before it reached the companion (Local Network Access permission, CORS/origin rejection, mixed content) or the upstream call failed. Diagnostics inside the companion and a more specific failure message in the page make that distinction visible.

## What Changes

- The companion logs one stylized, colored line per request to stdout: timestamp, method, target URL, Origin, status and duration, and response summary (status, content-type, size). CORS preflights get their own lines. Upstream failures log the underlying error cause instead of being swallowed, and a client that disconnects before the upstream responds is logged as such.
- Sensitive request headers (`authorization`, `cookie`, `x-api-key`, `proxy-authorization`) are redacted by default; an opt-in option prints all request data unredacted. An opt-in verbose option adds request/response headers and a body excerpt.
- A startup hint explains that if the page reports failure while no request appears in the log, the browser blocked the request before it reached the companion.
- The companion gains a `/health` endpoint (no upstream call) so the page can test reachability separately from the upstream request.
- The HTTP requester's failure panel shows the actual error and, when the browser exposes it, the local-network/loopback permission state, with guidance to re-enable it in site settings; the panel offers a "Testar companion" action that calls `/health` when companion mode is on.

## Capabilities

### New Capabilities

- `local-companion`: the local companion program's request logging, redaction and verbosity options, error-cause reporting, client-disconnect logging, and `/health` endpoint.

### Modified Capabilities

- `http-requester`: the failure state and companion-mode controls, so the page reports the real cause and can test companion reachability.

## Impact

- `companion/companion.mjs` and `companion/companion.test.mjs`.
- `src/pages/HttpRequester.svelte` failure panel and companion-mode section.
- No new dependencies; logging uses Node builtins and ANSI escape codes. The companion's request forwarding, origin allowlist, and CORS behavior are unchanged.

## Non-goals

- Fixing or changing how the browser's Local Network Access prompt behaves, or changing the origin allowlist.
- Persisting logs to a file; stdout redirection is enough.
- Starting the companion from the page, adding authentication to the companion, or changing the default proxy template.
