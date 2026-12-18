# Design: add-base64-qr-tools

## Context

The repo has no app yet. The sibling repo `moesio-f/comparador-renda-fixa` uses the same stack and provides patterns for the hash router, theme state, app shell, and deploy workflow. See proposal.md for scope.

## Goals / Non-Goals

**Goals:**
- Match the sibling repo's structure and scripts.
- Keep tool logic in pure functions with colocated Vitest tests; pages stay thin.
- Make QR codes with center icons scannable by phone cameras.

**Non-Goals:**
- No plugin system, dynamic imports, or per-tool state machines.
- No persistence in this change.

## Decisions

### D1: Scaffold by mirroring the sibling repo
Copy scripts, config, `.nvmrc`, `index.html`, `app.css` tokens, and `.github/workflows/deploy.yml`, with `base: '/tools/'`.

### D2: One tool registry feeds the menu and the nav
`src/lib/tools.ts` exports `TOOLS`. `Home.svelte` renders one card per entry; `App.svelte` renders one nav link per entry. Adding a tool is one entry plus one page. Route ids are the hash path segments (`base64`, `qr`).

### D3: Router and theme
`router.svelte.ts` exports `ROUTES = ['base64', 'qr']`, `parseHash`, a `Router` class with `$state`, and `href`. Empty or unknown hashes map to home. `theme.svelte.ts` follows the OS, stores the override under `theme`, and sets `data-theme`; `index.html` applies the stored theme before first paint.

### D4: Base64 codec as pure functions
`encode` and `decode` return `{ ok: true, value } | { ok: false, error }` and never throw. Encode uses `TextEncoder` and `btoa`; decode strips whitespace, accepts standard and URL-safe alphabets, restores padding, validates before `atob`, and decodes with `TextDecoder`. URL-safe encode replaces `+` and `/` and drops `=`.

### D5: QR rendering
Use `qrcode` for `QRCode.create(text, { errorCorrectionLevel: 'H' })`. `render.ts` exports `createQr`, `iconRect`, `isInRect`, `modulesToDraw`, and `renderQR`. The renderer draws a quiet zone and dark modules, skips modules inside the centered icon rect (at most 20% of the width), draws a light rounded patch, and draws the icon from an inline SVG data URL. Preview and PNG export use the same renderer; export is 1024 px and downloads `qrcode.png`.

### D6: Icon pool as inline SVG pixel art
`src/lib/qr/icons.ts` exports `ICONS` with `dinossauro`, `link`, `wifi`, `mail`, and `heart`. SVGs are monochrome and rasterized from data URLs. "Nenhum" is the default and renders no patch.

### D7: Inline pt-BR errors
Validation errors render next to the relevant field. Toasts are only for confirmations such as copy.

## Risks / Trade-offs

- Icon may reduce scannability: ECC H, blanked modules, and a quiet zone around the patch; scan each icon with a phone before archiving.
- Invalid Base64 or odd lengths: validate before `atob` and return a result object.
- QR text too long: catch `create` errors and return `{ ok: false }`.
- GitHub Pages 404 on first deploy: enable Pages source "GitHub Actions" after the workflow exists.
- Router and theme are duplicated across two repos: accepted while both are small.

## Migration Plan

None. First push to `main` with the workflow publishes the site; set Pages source to "GitHub Actions" once.
