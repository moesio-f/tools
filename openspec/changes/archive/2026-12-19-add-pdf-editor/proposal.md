## Why

The app's roadmap promises PDF tooling, and users need to merge, reorganize and shrink PDFs without uploading sensitive documents to an unknown server. The existing tools show the pattern: one static SPA, pt-BR UI, pure logic in `src/lib/`, all processing in the browser.

## What Changes

- Add a `PDF` tool at `#/pdf` (`src/pages/Pdf.svelte`), listed on the home index and header nav alongside Base64 and QR code.
- One unified page workspace: add multiple PDFs, preview thumbnails, reorder, rotate, duplicate, delete, and select pages.
- Export the selected pages or a range as a single PDF; splitting is done by exporting twice.
- Merge multiple inputs by combining pages from all added files.
- Offer two compression modes on export: lossless structural compression (object streams) and an explicit flatten-to-image mode that warns that text becomes unselectable. If an option produces a larger result than the equivalent uncompressed output, export the smaller one and show before/after sizes.
- Preserve metadata; warn that bookmarks, forms and links may be dropped when pages are copied.
- Reject password-protected PDFs with a clear pt-BR message.
- Use two new lazy-loaded dependencies, both processed entirely in the browser: `pdf-lib` (MIT, page/document assembly and lossless saving) and `pdf.js` (Apache-2.0, thumbnails, flatten rendering, page counts). Self-host the pdf.js worker, cmaps and standard fonts under `/tools/`; make no network calls with user data.
- Update the `tool-index` capability (menu, routes, footer of shipped tools) and README to include the PDF editor.

## Capabilities

### New Capabilities
- `pdf-editor`: Local browser-only PDF workspace covering multiple file inputs, page organization, selection/export, compression modes, size guard, encrypted-file rejection and privacy.

### Modified Capabilities
- `tool-index`: The home menu, header nav and hash route list must include the new PDF editor tool.

## Non-goals

- Editing text or vector content inside a PDF, annotations, form filling, signatures, stamps or OCR.
- Adding password protection or unlocking encrypted PDFs.
- Converting between PDF and other formats (separate future tool).
- Any backend, account, analytics, CDN-hosted asset or network upload.

## Impact

- New page `src/pages/Pdf.svelte`; pure logic and tests under `src/lib/pdf/` (page model, operations, export/compression helpers).
- New route and if/else branch in `src/App.svelte`; new entry and icon in `src/lib/tools.ts`, `src/lib/ui/ToolIcon.svelte`, router types and `Home.svelte` automatically via `TOOLS`.
- New dependencies `pdf-lib` and `pdf.js` (dynamic imports + self-hosted worker/assets); Vite copy/URL setup for GitHub Pages base `/tools/`.
- Updated `openspec/specs/tool-index/spec.md` delta and README tool list.
- Trade-off: page-copying via pdf-lib can drop document-level features (bookmarks, forms, links); communicated via warning, verified by a spike task.
