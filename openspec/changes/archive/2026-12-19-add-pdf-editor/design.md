## Context

The app is a static Svelte 5 SPA on GitHub Pages (`base: '/tools/'`) with no backend. Existing tools follow one page per tool, pure logic under `src/lib/<tool>/` with Vitest tests, and pt-BR UI. See `proposal.md` for motivation and `specs/pdf-editor/spec.md` for behavior.

Two realities shape the design:

- Structural PDF work (page copy, reorder, rotation) is well served by a pure-JS library; real text/vector editing or Ghostscript-style compression is not practical within the local-only, static-site constraints.
- Page thumbnails and flatten mode require rendering PDFs, which needs a renderer and its worker/font assets, all self-hosted and lazy-loaded.

## Goals / Non-Goals

**Goals:**

- Local-only, offline-capable workspace covering add/merge, reorder, rotate, delete, duplicate, select/range export and two compression modes.
- Keep PDF libraries and assets out of the main bundle and off unrelated pages.
- Keep page-model logic pure and unit-testable in Node; isolate browser-only rendering in a worker.
- Fail safely: reject encrypted/corrupt files without losing existing pages, and never deliver a compressed result larger than the uncompressed baseline.

**Non-Goals:**

- Editing text, annotations, forms, signatures, OCR, password protection or decryption.
- Deep preservation of outlines, AcroForm fields, links, named destinations or embedded files.
- Image-stream-level recompression (redoing JPEG/Flate images in place) or WASM compressors.
- Reworking the router or shared app shell beyond adding the new tool entry.

## Decisions

### Use `pdf-lib` for page assembly and `pdf.js` for rendering

- `pdf-lib` (MIT, pure JS) loads PDFs, copies pages across documents, applies rotation, removes pages, sets metadata and saves; it runs in Node for tests. Alternatives: `pdf.js` alone cannot write PDFs; custom PDF writing is too fragile; Ghostscript/MuPDF WASM is tens of MB and AGPL.
- `pdf.js` (Apache-2.0) counts pages, renders page thumbnails, and renders pages to canvas for flatten mode. It brings a worker script plus `cmaps/` and `standard_fonts/` data. Alternatives: browser built-in PDF viewer cannot render to canvas; server rendering violates local-only.
- Both are dynamically imported only by the PDF page/worker so other tools are unaffected.

### Self-host pdf.js assets under the Vite base path

- Import `pdfjs-dist` worker via Vite's `new Worker(new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url), { type: 'module' })` so hashing and `/tools/` base are handled at build time.
- Copy `cmaps/`, `standard_fonts/`, `wasm/` and `iccs/` from `node_modules/pdfjs-dist/` into `dist/pdfjs/` at build time via a small inline Vite plugin, and serve the same directories in dev middleware. No extra build dependency; no CDN URLs. `getDocument` receives local `cMapUrl`/`standardFontDataUrl`/`wasmUrl`/`iccUrl`.
- In the export worker, pdf.js runs without a DOM: set `useWorkerFetch: false`, `disableFontFace: true`, import `pdf.worker.mjs` so pdf.js uses its in-thread worker handler, and pass an `OffscreenCanvas`-backed `CanvasFactory`. This was verified with a text PDF and an image-heavy PDF during the spike.
- All document bytes stay in memory/Blob URLs; no network requests carry them.

### Workspace model is immutable sources plus page references

```ts
type SourceFile = { id: string; name: string; bytes: Uint8Array; pageCount: number; metadata?: ... };
type PageRef = { id: string; sourceId: string; pageIndex: number; rotation: 0 | 90 | 180 | 270 };
```

- The workspace is `PageRef[]` plus a `Set` of selected page ids. Moving, rotating, duplicating, deleting, range selection and "select all" are pure functions in `src/lib/pdf/model.ts`.
- Duplicating creates a new `PageRef` with a new id pointing at the same source page; deleting removes only the reference. Removing a source when its last page is gone releases its bytes.
- File loading validates each input with `pdf-lib` (`PDFDocument.load`, rejecting encrypted PDFs) before adding pages; invalid files leave existing state untouched.

### Export pipeline with a single size guard

1. Build the uncompressed baseline with `pdf-lib`: copy selected pages in workspace order from their sources, set page rotation, copy metadata (title/author/subject/keywords/etc.) from the first input, `save({ useObjectStreams: false })`.
2. Lossless mode: same document saved with `useObjectStreams: true`; keeps text/vector content.
3. Flatten mode: render each selected page with `pdf.js` at a fixed scale (start at 1.5× / ~150 DPI) to an offscreen canvas, encode JPEG at quality ~0.8, embed each image as a full-page PDF and rebuild with `pdf-lib`. User must confirm the destructive warning before this path runs.
4. Compare the chosen result's byte length with the baseline. If it is larger or equal, deliver the baseline instead and set a "kept smaller result" flag. UI shows sum of input sizes vs delivered size and the fallback message when applicable.
- Metadata is copied from the first source that has metadata; simpler than per-source merging and predictable.
- Comparison baseline for both modes is the uncompressed export of the same selected pages, matching the spec wording.

### Run heavy PDF work off the main thread

- A dedicated module worker (`src/lib/pdf/pdf.worker.ts`, imported with `new Worker(new URL(...))`) handles loading/validation and all export modes using `pdf-lib` and `pdf.js`; flatten uses `OffscreenCanvas` in the worker. This keeps large merges/flattens from freezing the UI.
- Thumbnails use `pdf.js` on the main thread with bounded concurrency and lazy rendering as thumbnails scroll into view; this avoids shipping rendered bitmaps across the worker boundary. PDF.js parsing still runs in its own worker.
- The main thread retains source bytes in a side map for thumbnail rendering and sends a copy to the worker's `Map<sourceId, Uint8Array>` on upload; page state holds only metadata and page refs. Deleting the last page of a source removes it from both maps and destroys its pdf.js document; unmounting the page disposes the worker and closes all pdf.js documents.

### UI composition

- `src/pages/Pdf.svelte` owns Svelte runes state: sources, pages, selection, export options, progress/errors, result sizes.
- Drop zone + file picker; thumbnail grid with per-page controls (rotate, duplicate, delete) and keyboard-accessible move left/right buttons alongside drag reorder; selection checkbox on each page plus "select all"/range selection input; export bar with compression radio, persistent "bookmarks, forms and links may be dropped" warning, destructive-flatten confirmation, and result panel.
- Wire-up: add `'pdf'` to `Tool.route` and router types/tests, `TOOLS` entry and icon, `App.svelte` branch, README list. Update `tool-index` spec delta.

### Testing

- Unit tests in Node for `model.ts` (add, move, rotate, duplicate, delete, selection, range parsing) and export helper pure parts (page ordering, rotation mapping, metadata choice, size comparison/fallback).
- Integration tests with `pdf-lib` in Vitest: generate small PDFs in-memory, merge/reorder/rotate/delete/export, assert page counts/rotation/order and metadata; test encryption rejection.
- Browser-only behavior (thumbnails, lazy worker asset loading, flatten rendering, offline run) verified with a manual smoke checklist using a few real PDFs; no new browser test dependency.

## Risks / Trade-offs

- **`pdf-lib` drops document-level features (bookmarks, forms, links, destinations)** → always show the warning; add a spike task at the start to test real PDFs and record actual behavior so the warning is honest; accept non-preservation as scope.
- **`pdf-lib` upstream is quiet / may have edge-case bugs** → pin version in `package.json`, keep copy/export behind our own module boundary, and test with representative PDFs; a maintained fork can replace it later without UI changes.
- **Flatten mode destroys selectable text and can balloon vector PDFs** → explicit confirmation, size guard falls back to uncompressed export, and show before/after sizes.
- **Self-hosted pdf.js assets break under `/tools/` base or load from CDN by default** → local Vite plugin copies assets, explicit local `cMapUrl`/`standardFontDataUrl`, worker built via `new URL(..., import.meta.url)`, test built `dist/` under the `/tools/` prefix and offline.
- **Large PDFs exceed browser memory** → keep one copy of source bytes in the worker, release deleted sources, revoke thumbnail object URLs; surface a clear error if allocation/rendering fails rather than crashing silently.
- **pdf.js asset sizes increase deploy size** → assets are copied on build and fetched only when the PDF page/worker requests them; unrelated tools never import them.
- **Encrypted PDF detection differences** → test with password-protected samples; if `pdf-lib` cannot reliably flag encryption, detect via `pdf.js` password exception before adding pages.

## Migration Plan

Additive static-site change: add page/route/tool entry and dependencies; deploy requires only rebuilding the SPA. Rollback is removing the tool entry, route branch, page and `src/lib/pdf/`; no persisted data or server migration exists. Old links to `#/pdf` would fall back to the home menu after removal via existing unknown-route handling.
