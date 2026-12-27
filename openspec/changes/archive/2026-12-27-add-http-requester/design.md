## Context

Static SPA on GitHub Pages, no backend (see proposal). The new tool is the first one whose purpose is a network call, so the design centers on three browser constraints: CORS exposure rules, forbidden request headers, and safe rendering of untrusted response bodies.

## Goals / Non-Goals

**Goals:**
- One composed request in memory, sent with `fetch`, cancelled via `AbortController`.
- Kind-aware response rendering from a single body read: `arrayBuffer` once, then text decoded for text-like kinds and a `Blob` for image/download kinds.
- Pure, unit-tested helpers for URL normalization, header rows to pairs, and response-kind classification plus JSON pretty-printing.
- An opt-in local companion (user-run on loopback) for servers that refuse cross-origin reading, with no third party in the path.

**Non-Goals:**
- Bypassing CORS from the page itself in direct mode, executing HTML preview scripts, persisting anything, or downloading unbounded bodies into memory beyond one response.

## Decisions

- **Explain CORS always; bypass only through a user-run local companion.** Public providers were rejected on evidence checked at implementation time: corsproxy.io requires a personal API key in every URL, codetabs does not forward POST, allorigins raw loses the response status, and corsfix serves only origins registered in its dashboard (403 `domain_not_registered` otherwise), besides putting a third party in the traffic path. So routing happens on the user's own machine: a single-file, zero-dependency companion binds `127.0.0.1` only (default port 8787), reads the target from `?url=`, forwards method, headers, and body, and returns status, headers, and body. It answers CORS preflights only for allowlisted origins (the production origin and localhost development origins), including `Access-Control-Allow-Private-Network: true`; Chrome additionally gates https-to-loopback fetches behind a Local Network Access permission prompt, after which loopback is exempt from mixed-content blocking. The page template mechanism is unchanged, defaulting to `http://127.0.0.1:8787/?url={url}`. Run model: the companion ships in the repo as a single file using only Node builtins. Primary distribution is GitHub-direct npx over a root `bin` entry (`tools-companion` in the root package.json, pointing at the same file), run with `npx -y --allow-git=all github:moesio-f/tools` (the flag is required on npm 12, where git fetching is disabled by default; npm registry publishing was rejected because it needs a personal account/scope and a separate publish step). Running from a repo clone with `npm run companion` (or directly via `node companion/companion.mjs`) remains the source/development path. No global install, no daemon or autostart; it runs in the foreground, so Ctrl+C or closing the terminal ends it, and it must not import anything from `node_modules`. Updates ship with pushes to main; the page works unchanged regardless. Alternatives considered: a browser extension companion (rejected: store review and messaging overhead for large bodies; revisit if local-server friction proves bad) and a self-hosted relay (rejected: breaks static-only deployment and makes the author the traffic intermediary). Failure copy names CORS, mixed content, and connectivity without claiming a specific cause, and warns the request may have reached the server.
- **Header rows UI over a raw textarea.** Repeatable key/value rows with add/remove match Bruno-style expectations and work on mobile. Empty keys are dropped by a pure conversion function. The body is one textarea shown only for POST, PUT, and PATCH; `Content-Type` is just a header row, so no preset select is needed in v1.
- **Sandboxed iframe for HTML, never inline HTML.** The preview uses `sandbox` with no `allow-scripts` and no `allow-same-origin`, fed via `srcdoc`, with the final response URL as document base where injected. Alternative: `{@html}` inline. Rejected: remote scripts would run in the app origin. Trade-off: preview links/forms are inert, which is acceptable for a preview.
- **Classify by content type, fall back to JSON sniffing.** JSON kind when the type says JSON or the text parses as JSON; HTML and image by type; text-like by type prefix or successful UTF-8 decode without replacement-heavy garbage; otherwise binary download. Response headers listed are only those `response.headers` exposes.
- **Static import, no lazy chunk.** The page is thin like Base64/Qr, so no dynamic import plumbing in App.svelte.
- **No seeded URL.** The URL field starts empty per user decision; users who hit CORS first see the explanation requirement do its work.
- **Blob URL lifecycle.** Image/download blob URLs are revoked when a new response replaces the old one or the page component unmounts.

## Risks / Trade-offs

- [Users read CORS refusals as broken tools] → Error copy and the on-page notice set expectations up front; error statuses still render normally so server errors are never confused with browser refusals.
- [Very large response bodies exhaust memory] → One response only; binary kinds are not text-decoded. A hard preview cap is deferred until a real case appears.
- [Malformed HTML breaks base injection] → Source toggle is always available as the reliable fallback view.
- [Global trust footer overclaims on this page] → The page carries its own direct-request notice, and the tool-index delta scopes the local-execution requirement.
- [Companion not running, or listening on a different port] → The network failure panel explains connectivity, and the endpoint template is editable so the port can be corrected without a code change.
- [Other websites probe the user's loopback listener] → The companion binds loopback only and allowlists origins; Chrome's Local Network Access prompt gates first contact per site.
- [Users expect the companion to keep running in the background] → Deliberately foreground-only: README says to keep the terminal open while using the tool, and the page failure panel covers the stopped case.
- [npm git fetching blocked or cold-cache install is slow] → The documented command carries `--allow-git=all` for npm 12; the first run downloads the root production dependencies into the npx cache and reruns reuse them, and the repo-clone path remains as fallback.
