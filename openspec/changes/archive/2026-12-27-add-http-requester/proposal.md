## Why

The toolbox has no network tool. Probing a website or API from the browser means leaving for an external client and sending request data to a third party. A minimal in-browser HTTP requester covers that case inside the static SPA.

## What Changes

- Add an HTTP requester page at `#/http`: method selector, URL field, repeatable header rows, and a raw body field shown only for POST, PUT, PATCH. Send runs one `fetch`; cancel aborts it. No URL is pre-filled.
- Render the response by kind: status, elapsed time, size, final URL; pretty JSON with raw toggle, sandboxed HTML preview (source toggle), image, plain text, or binary download. Copy reuses the clipboard helper.
- Browser limits are explained, not silently bypassed: when the browser refuses to expose a response (CORS, mixed content, offline), the page explains in pt-BR and warns the request may still have reached the server. An off-by-default toggle can route the request through a local companion program running on the user's own machine (editable loopback template with a `{url}` token), always under a prominent warning that the companion sees the full request and response and must be trusted.
- Add the tool to the home index under a new "Rede" group, with a sidebar entry and icon. Mobile bottom navigation is unchanged.
- Amend the `tool-index` local-execution and trust requirements: this tool intentionally sends a network request, by default directly from the browser to the entered URL, with no storage, cookies, or analytics; the opt-in local companion mode routes through a program on the user's own machine instead, documented on the page itself.
- Remove em-dash characters from live sources and specs (found by grep), and keep new code, specs, and tasks free of them.

## Capabilities

### New Capabilities
- `http-requester`: one-off HTTP requests from the browser with method, URL, header rows, and body input, plus kind-aware response rendering and honest CORS/network error explanation.

### Modified Capabilities
- `tool-index`: new "Rede" group and route for the home index and navigation, plus a scoped exception to local execution and the trust footer for the requester page.

## Impact

- New page `src/pages/HttpRequester.svelte` (thin UI, statically imported like Base64) and pure logic in `src/lib/http-requester/` with unit tests. A single-file, zero-dependency companion script (user-run on loopback) runs via GitHub-direct `npx` (root `bin` entry) and also from a repo clone via `npm run companion`, with README instructions.
- Router, tools list, icon, App page branch, and README gain the new tool.
- No new dependency: platform APIs cover everything.

## Non-goals

- No collections, history, environments, variables, saved requests, or any storage (memory only; reload loses the request and response).
- No proxy by default, no bundled proxy account or key, and no hosted server deployed by this site (the companion is user-run locally only); no cookie jar, auth types beyond header rows, multipart/file upload, or script execution in HTML previews.
- No syntax highlighting dependency and no seeded example URL.
