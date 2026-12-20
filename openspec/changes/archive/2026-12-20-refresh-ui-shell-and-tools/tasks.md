## 1. Typography and tokens

- [x] 1.1 Add the self-hosted Archivo variable woff2 (Latin/pt-BR subset) and its OFL license file under `public/fonts/`; confirm no npm dependency is added.
- [x] 1.2 Declare `@font-face` in `src/app.css` with `font-display: swap`, add `--font`/`--font-mono` tokens, preload the font in `index.html`, and verify the asset path resolves under the `/tools/` Vite base in dev and build.
- [x] 1.3 Apply the Archivo-centered type scale in `src/app.css` (heading tracking, home heading clamp, body/secondary/hint sizes) while keeping existing color, radius and spacing tokens.

## 2. Shared UI foundations

- [x] 2.1 Normalize `.btn` sizing in `src/app.css` (40px regular, 44px on small/coarse-pointer viewports) and remove per-page button height overrides; add/verify primary, ghost, danger and small variants.
- [x] 2.2 Add shared `.segmented`/segment styles, inline error box styling, `.page-intro` styling and shared dropzone styles in `src/app.css`.
- [x] 2.3 Create `src/lib/ui/ConfirmDialog.svelte` with dialog semantics, labelled heading, initial focus on Cancelar, Escape/Cancelar dismissal, and Confirmar/Continuar callback support.
- [x] 2.4 Define the shared move/remove action vocabulary and inline SVG/icon treatment for document tools ("Mover para antes", "Mover para depois", "Remover") with error styling for removal.

## 3. App shell

- [x] 3.1 Replace the inline header nav in `src/App.svelte` with the brand home link and a `Menu` disclosure button (`aria-expanded`, `aria-controls`, chevron) that opens a panel listing Início plus every tool from `TOOLS` with icon and label.
- [x] 3.2 Implement menu dismissal on link activation, Escape, outside click and route change, mark the current home/tool row, and add mobile full-width panel styling without a second nav row.
- [x] 3.3 Replace the single-line footer with the trust footer: Brazilian Portuguese local-execution statement plus GitHub link to `https://github.com/moesio-f/tools`, removing the MIT mention; stack cleanly on mobile.

## 4. Home page

- [x] 4.1 Update `src/pages/Home.svelte` to the quiet hub: short heading, single trust line, flat responsive `TOOLS` grid, and no extra labels or CTA copy.
- [x] 4.2 Refine the tool card anatomy and states: 48px icon plate, name, one-line blurb, accent hover/focus border, icon plate emphasis, and `prefers-reduced-motion` handling.

## 5. Tool pages

- [x] 5.1 Base64: trim intro, switch direction to the segmented control, align URL-safe and secondary swap actions, move Copiar into the output field header with inline "Copiado!" feedback, and remove the bottom action row and floating toast.
- [x] 5.2 QR code: trim intro, apply shared control/error styles, move "Baixar PNG" beneath the preview card (disabled until a preview exists), and preserve the preview/icon behavior on mobile.
- [x] 5.3 PDF editor: trim intro, apply shared dropzone/button/error styles, remove the duplicate empty-state card, unify page move/rotate/duplicate/remove action styling and wording, and replace the inline flatten modal with `ConfirmDialog`.
- [x] 5.4 Comprimir PDF: trim intro, apply shared dropzone/button/error/preset styles, remove the duplicate empty-state card, and replace the inline flatten modal with `ConfirmDialog`.
- [x] 5.5 Imagens para PDF: trim intro, apply shared button/error/add-area styling, keep the required empty invitation and disabled generation action, and unify item move/remove controls with the PDF editor vocabulary.

## 6. Verification

- [x] 6.1 Remove any leftover duplicated intro/error/dropzone/modal/page-action CSS and confirm only genuinely shared patterns live in `src/app.css` or `src/lib/ui/`.
- [x] 6.2 Run `npm run check`, `npm test` and `npm run build`; fix any regressions and verify built font URL under `/tools/`.
- [x] 6.3 Manually verify all pages in light/dark and desktop/mobile widths: menu keyboard/outside/Escape behavior, current markers, focus-visible states, touch targets, no horizontal scroll, inline errors, and Images-to-PDF empty/generate states.
- [x] 6.4 Verify local-only constraints: no external font/network requests, archivo renders offline after load, and `openspec validate refresh-ui-shell-and-tools --strict` passes.
