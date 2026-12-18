# Proposal: add-base64-qr-tools

## Why

The repo has no app yet. It will host small browser-only tools on GitHub Pages. The first two are a Base64 codec and a QR generator with a center icon, plus the app shell.

## What Changes

- New static SPA: Svelte 5, Vite, TypeScript, hash router, light/dark theme, deployed to GitHub Pages at `moesio-f.github.io/tools/` (same setup as `moesio-f/comparador-renda-fixa`).
- Home menu with one card per tool, rendered from a tool registry. Header nav uses the same registry.
- Base64 tool (`#/base64`): live encode/decode, UTF-8 safe, URL-safe toggle, whitespace-tolerant decode, inline pt-BR errors.
- QR generator (`#/qr`): free text, error correction level H, canvas renderer that blanks modules under a center icon, fixed pixel-art icon pool with "Nenhum", PNG download.

## Capabilities

### New Capabilities

- `tool-index`: app shell, home menu, header nav, hash routing, theme.
- `base64-codec`: text Base64 encode/decode with URL-safe variant and inline errors.
- `qr-generator`: QR code generation with fixed center icon pool and PNG download.

### Modified Capabilities

None.

## Non-goals

- No uploaded QR icons.
- No QR styling options (colors, dot shapes, gradients, size sliders).
- No SVG download.
- No Base64 for files or data URIs.
- No persistence or shareable URL state.
- No PDF tool yet.

## Impact

- New files: `package.json`, `vite.config.ts`, `.nvmrc` (Node 24), `tsconfig.json`, `svelte.config.js`, `index.html`, `src/app.css`, `.github/workflows/deploy.yml`.
- New runtime dependency: `qrcode` for the module matrix. Types via `@types/qrcode` (dev). Base64 uses `TextEncoder`, `TextDecoder`, `btoa`, and `atob`.
- Pages in `src/pages/` (`Home.svelte`, `Base64.svelte`, `Qr.svelte`), pure logic in `src/lib/base64/` and `src/lib/qr/` with Vitest tests, router and theme in `src/lib/state/`.
