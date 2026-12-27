## 1. Pure logic in src/lib/http-requester/

- [x] 1.1 Add request composition helpers: URL normalization (missing scheme becomes https, invalid URL reported) and header-row conversion (empty keys dropped, order preserved)
- [x] 1.2 Add unit tests for the request helpers covering scheme addition, invalid URL, and empty header rows
- [x] 1.3 Add response helpers: content-kind classification (json, html, image, text, binary), JSON pretty-printing with raw fallback, and text decoding
- [x] 1.4 Add unit tests for the response helpers covering each content kind and invalid JSON falling back to raw text

## 2. Requester page

- [x] 2.1 Create src/pages/HttpRequester.svelte with method selector, empty-by-default URL field, add/remove header rows, body field shown only for POST/PUT/PATCH, send and cancel actions, inline errors, and the on-page direct-request notice in pt-BR
- [x] 2.2 Add response rendering: status/time/size/final-URL line (reusing formatBytes), body views per kind (pretty JSON with raw toggle, sandboxed HTML preview with source toggle, image, plain text, binary download), headers view from exposed headers only, and copy for text bodies, revoking blob URLs when replaced or unmounted
- [x] 2.3 Add the network failure panel in pt-BR (CORS, mixed content, and connectivity as possible causes, plus the may-have-reached-the-server warning) and the pre-send flag for http targets on this https origin

## 3. Wiring

- [x] 3.1 Add the `http` route to src/lib/state/router.svelte.ts
- [x] 3.2 Add the Rede group and tool entry in src/lib/tools.ts, its icon in src/lib/ui/ToolIcon.svelte, and the page branch in src/App.svelte
- [x] 3.3 List the tool in README.md under a Rede heading in pt-BR

## 4. Em-dash cleanup and verification

- [x] 4.1 Remove em-dash characters (U+2014) from live sources and specs: search src/, openspec/specs/, README.md, and this change, replace each with a comma, colon, or hyphen as grammar requires (known pre-existing hits at capture time: src/lib/pdf/PdfThumbnail.svelte and openspec/specs/tool-index/spec.md), and verify zero matches outside openspec/changes/archive/, which are historical records and out of scope
- [x] 4.2 Run npm run check, npm test, and npm run build, and fix what they surface
- [x] 4.3 Run openspec validate for this change and confirm all artifacts pass

## 5. Optional local companion mode

- [x] 5.1 Change `DEFAULT_PROXY_TEMPLATE` to the loopback companion template (`http://127.0.0.1:8787/?url={url}`) and update its unit test; helper behavior unchanged
- [x] 5.2 Reword the toggle label, endpoint label, warning, and on-page notice in HttpRequester.svelte for the local companion (program on the user's own machine, sees request and response, run only trusted code)
- [x] 5.3 Add a single-file Node companion script (binds 127.0.0.1 only, origin allowlist for the production origin and localhost development origins, preflight with private-network header, forwards method/headers/body and returns status/headers/body, imports nothing from node_modules) plus a `companion` script in package.json so `npm run companion` starts it with no install step, with a unit test for its request handler logic
- [x] 5.4 Update the README Rede entry with companion run instructions (clone the repo, run `npm run companion` with no install step, keep the terminal open while using the tool, Ctrl+C to stop) replacing the public proxy mention
- [x] 5.5 Run npm run check, npm test, npm run build, and openspec validate, and fix what they surface

## 6. Companion distribution via npx

- [x] 6.1 Add a root `bin` entry (`tools-companion` pointing at companion/companion.mjs) to package.json and remove companion/package.json (the registry manifest is no longer needed); the root `npm run companion` script keeps working from the same file
- [ ] 6.2 Verify the GitHub-direct npx path: locally against a file:// git remote of the repo (proxied GET and OPTIONS preflight from a clean directory), and against `github:moesio-f/tools` after this change is pushed to main
- [x] 6.3 Update the page hint and README to present `npx -y --allow-git=all github:moesio-f/tools` as the primary run path (the flag is needed on npm 12), keeping the repo-clone path as alternative
- [x] 6.4 Run npm run check, npm test, npm run build, and openspec validate, and fix what they surface
