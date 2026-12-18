# Tasks: add-base64-qr-tools

Design references (design.md): D1 scaffold mirror, D2 tool registry, D3 router/theme, D4 base64 result object, D5 QR renderer, D6 icon pool, D7 inline pt-BR errors. Spec deltas live under `specs/` in this change folder.

## 1. Scaffold (D1)

- [x] 1.1 Create `package.json`: `"name": "tools"`, `"private": true`, `"type": "module"`, scripts `dev` (`vite`), `build` (`vite build`), `check` (`svelte-check --tsconfig ./tsconfig.json`), `test` (`vitest run`), devDependencies `svelte`, `@sveltejs/vite-plugin-svelte`, `@tsconfig/svelte`, `svelte-check`, `typescript`, `vite`, `vitest` (match the sibling repo's versions). No runtime dependencies yet.
- [x] 1.2 Create `vite.config.ts`: `defineConfig` from `vitest/config`, `base: '/tools/'`, `plugins: [svelte()]`, `test: { include: ['src/**/*.test.ts'] }`. Copy `svelte.config.js` and `tsconfig.json` shape from the sibling repo (`@tsconfig/svelte` base).
- [x] 1.3 Create `.nvmrc` containing `24` and a `.gitignore` for `node_modules/` and `dist/`.
- [x] 1.4 Create `index.html`: `lang="pt-BR"`, title `Ferramentas`, `<div id="app">`, and an inline `<script>` that reads the `theme` localStorage key and sets `document.documentElement.dataset.theme` before first paint (no-flash, same key the theme state writes; mirror the sibling repo's index.html).
- [x] 1.5 Create `src/app.css` with the sibling repo's design tokens (light/dark color vars driven by `data-theme`, radii, spacing) and `src/main.ts` (`mount(App, { target: document.getElementById('app')! })`, importing `./app.css`), plus a placeholder `src/App.svelte`.
- [x] 1.6 Run `npm ci`, `npm run dev` (serves), `npm run check` (passes), `npm run build` (produces `dist/`). `npm test` is expected to fail with "no tests" until task 3.2; verify it afterwards.

## 2. App shell: menu, routing, theme (D2, D3)

- [x] 2.1 Create `src/lib/state/router.svelte.ts`: `ROUTES` const `['base64', 'qr']` plus the home fallback, `parseHash` that strips `#/`, a `Router` class with `$state` fields `route` and a `page` getter where `''` and unknown hashes mean home; `hashchange` listener; export `router` singleton and `href(route)` building `#/<route>` (home is `#/`). Mirror the sibling's `router.svelte.ts` with the home-default change.
- [x] 2.2 Copy `src/lib/state/theme.svelte.ts` from the sibling repo unchanged in behavior: OS-follow default, `toggle()`, stored choice under the `theme` localStorage key, `data-theme` on `<html>`.
- [x] 2.3 Create `src/lib/tools.ts` exporting `TOOLS: readonly { route: 'base64' | 'qr'; label: string; blurb: string; icon: string }[]`, the single source for menu cards and nav links. Entries: Base64 (`Codificar e decodificar texto`) and QR code (`Gerar QR com ícone no centro`); `icon` keys reference small inline SVGs used by both cards and nav.
- [x] 2.4 Write `src/App.svelte`: header with brand `Ferramentas`, nav rendering one link per `TOOLS` entry plus home, `aria-current='page'` on the active link, theme toggle button (pt-BR `aria-label`), `<main>` rendering the page component from `router`, footer `MIT · tudo roda no seu navegador`.
- [x] 2.5 Create `src/pages/Home.svelte`: heading `O que você quer fazer hoje?`, responsive card grid, one card per `TOOLS` entry (icon, label, blurb), the whole card is a single `<a>` to `href(route)`.
- [x] 2.6 Verify manually: opening `#/` shows the menu, `#/base64` and `#/qr` render placeholder pages, an unknown hash (`#/nope`) falls back to the menu, navigation never reloads the page, theme persists across reloads with no flash. Also add `src/lib/state/router.test.ts`: `parseHash`-level pure checks (empty → home, unknown → home, `#/qr` → qr) so shell logic has at least one unit test.

## 3. Base64 codec library (D4, spec: base64-codec)

- [x] 3.1 Create `src/lib/base64/codec.ts` exporting `encode(text: string, opts: { urlSafe?: boolean }): Result` and `decode(input: string, opts: { urlSafe?: boolean }): Result` where `Result = { ok: true; value: string } | { ok: false; error: string }`. Implementation per D4: `TextEncoder` to bytes then `btoa(String.fromCharCode(...bytes))`; decode strips all `\s` first, restores missing padding from `length % 4`, validates alphabet and length before `atob`, then `TextDecoder`. `urlSafe` encode swaps `+`→`-`, `/`→`_` and strips `=`; decode accepts both alphabets and padded or unpadded input. Never throws.
- [x] 3.2 Create `src/lib/base64/codec.test.ts` covering: round trip of `José 🦕` both directions; empty input gives empty output; `aGVsbG8=` decodes to `hello`; line-wrapped input with `\n` decodes clean; `aGVsbG8!!` returns `ok: false`; urlSafe encode of bytes that would contain `+/=` contains none of them and decodes back; JWT-style unpadded urlSafe input decodes; standard encode with toggle off contains padding.

## 4. Base64 page (D7, spec: base64-codec)

- [x] 4.1 Create `src/lib/clipboard.ts`: `copy(text): Promise<boolean>` wrapping `navigator.clipboard.writeText` with a failure path. Reuse this in the QR page later; do not duplicate.
- [x] 4.2 Create `src/pages/Base64.svelte`: two textareas (input `Entrada`, output `Saída`), a direction toggle `Codificar`/`Decodificar` (default Codificar), a swap button that moves output into input, a `URL-safe` checkbox, live recompute on every input change (no button), inline pt-BR error next to the output when `decode` returns `ok: false` (clears the output, keeps the input), and a `Copiar` button using `copy()` with a toast confirmation (`Copiado!`) rendered in the page.
- [x] 4.3 Wire the page into `App.svelte` (route `base64`) if not already, and verify each base64-codec scenario manually against the spec: live output, swap, url-safe, wrapped paste, illegal char error, copy confirmation.

## 5. QR library (D5, D6, spec: qr-generator)

- [x] 5.1 Add the runtime dependency: `npm install qrcode` and `npm install -D @types/qrcode`. No other deps.
- [x] 5.2 Create `src/lib/qr/icons.ts` exporting `ICONS: readonly { id: string; label: string; svg: string }[]`: hand-drawn monochrome pixel-art inline SVGs for `dinossauro`, `link`, `wifi`, `mail`, `heart` (own drawings, not any Google asset), pt-BR labels. The page treats "Nenhum" as a separate non-entry default.
- [x] 5.3 Create `src/lib/qr/render.ts`: `createQr(text: string): { ok: true; qr } | { ok: false }` wrapping `QRCode.create(text, { errorCorrectionLevel: 'H' })` and catching its throw as `ok: false` (capacity exceeded); `iconRect(moduleCount): { x, y, w, h } | null` returning a centered rect at 20% of the module count; `isInRect(row, col, rect)` used by the renderer; `renderQR(canvas, qr, { icon: Icon | null, scale })` that fills light background with quiet zone, draws dark modules skipping those inside `iconRect`, then draws the light rounded patch and the rasterized icon SVG (`data:` URL + `Image`, no fetch) on top. Preview and PNG export call the same `renderQR`.
- [x] 5.4 Create `src/lib/qr/render.test.ts`: `createQr` returns `ok: true` for a URL and `ok: false` for input longer than the version 40 level H capacity (~1273 chars); `iconRect` is centered and at most 20% of the module count; `isInRect` true inside, false outside; with `icon` the renderer leaves blank modules inside the rect and draws the rest (assert on canvas pixel reads via a mocked 2D context call log, or factor module drawing into a pure `modulesToDraw(qr, rect)` helper and assert that list).

## 6. QR page (D7, spec: qr-generator)

- [x] 6.1 Create `src/pages/Qr.svelte`: a `Texto` textarea, an icon picker rendering one labeled radio button per `ICONS` entry plus `Nenhum` (default, checked), a live `<canvas>` preview re-rendered on any change, an inline pt-BR error when `createQr` returns `ok: false`, whitespace-only input treated as empty (no preview, no error), and a `Baixar PNG` button that renders offscreen at 1024 px and downloads `qrcode.png` via `canvas.toBlob` + object URL.
- [x] 6.2 Wire the page into `App.svelte` (route `qr`), and verify each qr-generator scenario manually: live preview, empty input, every icon selectable, download contains the icon patch, overlong input shows the pt-BR error.

## 7. Verification and docs

- [x] 7.1 Update `README.md`: move Base64 and QR code from the "O que vem na fila" list to a `Ferramentas` list of shipped tools; keep PDF queued.
- [x] 7.2 Full gate passes: `npm run check`, `npm test`, `npm run build`, all locally green.
- [x] 7.3 Acceptance sweep against both spec deltas: phone-camera scan of the QR with each pool icon and "Nenhum"; no-flash theme on reload; direct deep links `#/base64` and `#/qr` work in a fresh tab; no network request carries tool input (devtools network tab with text in both tools).