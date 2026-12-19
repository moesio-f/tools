## 1. Spike and setup

- [x] 1.1 Spike: run `pdf-lib` on 3–4 real PDFs (text, scanned, form/bookmark-heavy, password-protected) to record what survives page copying (metadata, bookmarks, forms, links), rotation behavior, and the encryption error; note results in the change and adjust the warning text if needed
- [x] 1.2 Add pinned `pdf-lib` and `pdfjs-dist` dependencies to `package.json`; confirm MIT/Apache-2.0 licenses and that both are dynamically imported only from PDF modules/worker
- [x] 1.3 Build the Vite setup: module worker via `new URL('...worker', import.meta.url)`, build-time copy of `pdfjs-dist` `cmaps/` and `standard_fonts/` into `dist/pdfjs/`, and dev-server middleware serving them locally; confirm paths work under base `/tools/`

## 2. Page model and pure helpers

- [x] 2.1 Create `src/lib/pdf/model.ts` with `SourceFile`/`PageRef` types and pure operations: add file pages, reorder/move, rotate 90°, duplicate, delete, select/deselect, select all, apply range selection, compute export order and source cleanup
- [x] 2.2 Add `src/lib/pdf/model.test.ts` covering every scenario: merge order, move before page 1, rotate multiples of 90, duplicate sharing source, deleting last page, selection/range, export disabled cases
- [x] 2.3 Create `src/lib/pdf/plan.ts` pure helpers for rotation mapping, metadata source selection (first input with metadata), and compression size-guard decision; add `src/lib/pdf/plan.test.ts` covering metadata from first source, fallback when chosen output is larger or equal, and kept-smaller flag

## 3. PDF worker and export pipeline

- [x] 3.1 Implement the worker protocol and client (`src/lib/pdf/worker-client.ts` + `src/lib/pdf/pdf.worker.ts`): load bytes into worker-held `Map<sourceId, Uint8Array>`, validate PDFs, return page counts/metadata, reject invalid and encrypted PDFs (pt-BR error codes), release deleted sources, and expose cleanup on unmount
- [x] 3.2 Create `src/lib/pdf/export.ts` using `pdf-lib` to build a selected-pages PDF: copy pages in workspace order, apply rotations, copy metadata from first source, save uncompressed baseline and lossless (`useObjectStreams: true`) variants; add `src/lib/pdf/export.test.ts` generating PDFs in memory to verify page count/order, rotation, metadata, and larger/smaller selection with the size guard
- [x] 3.3 Implement flatten-to-image export in the worker using `pdf.js` + `OffscreenCanvas` (fixed scale ~1.5×, JPEG ~0.8), enforce prior user confirmation in the client flow, compare against uncompressed baseline, and fall back to the smaller result with the appropriate flag
- [x] 3.4 Add worker error handling and progress messages for load/export/flatten, including clear errors for corrupt files, failed thumbnails, and memory/allocation failures; ensure source bytes and object URLs are released when pages are removed or the page unmounts

## 4. Thumbnails and self-hosted pdf.js

- [x] 4.1 Add `src/lib/pdf/pdfjs.ts` to lazily import `pdf.js`, configure `workerSrc`, `cMapUrl` and `standardFontDataUrl` to self-hosted paths under the `/tools/` base with no CDN fallbacks
- [x] 4.2 Build a Svelte thumbnail component that renders pages lazily via IntersectionObserver with bounded concurrency, reflects workspace rotation, revokes object URLs when removed, and shows a placeholder when rendering fails while keeping page actions usable

## 5. UI and app integration

- [x] 5.1 Add the PDF tool to `src/lib/tools.ts`, `ToolIcon.svelte`, router route `'pdf'` and its tests, `App.svelte`, and the home nav; confirm `#/pdf` deep link marks PDF as current and PDF-specific assets still do not load on home/Base64
- [x] 5.2 Build `src/pages/Pdf.svelte` layout: pt-BR heading/intro, drop zone and file picker, empty workspace state, loading/progress states, file-rejection errors, and the persistent warning that bookmarks, forms and links may be dropped when pages are present
- [x] 5.3 Add the page grid with thumbnails, drag reorder plus keyboard-accessible move left/right buttons, rotate/duplicate/delete controls, per-page selection checkboxes, select-all and page-range selection input
- [x] 5.4 Add the export panel: lossless vs flatten radio (flatten requires a confirmation dialog with pt-BR destructive warning), export button disabled when workspace empty or selection empty, download of result, original-vs-exported sizes, and the "kept smaller result" notice on fallback

## 6. Verification and docs

- [x] 6.1 Update the pt-BR README tool list and descriptions to include the PDF editor and its local-only behavior
- [x] 6.2 Run `npm run check`, `npm test`, `npm run build`; inspect `dist/` to confirm pdf.js assets, worker, and lazy chunks resolve under `/tools/` and no CDN or external URLs are referenced
- [x] 6.3 Manual browser smoke test: add/merge PDFs, reject invalid and encrypted files, reorder/rotate/delete/duplicate, export a page range twice to split, export text PDF losslessly (text still selectable), confirm flatten warning and output, trigger size-guard fallback, verify metadata, then repeat with network disabled and check unrelated tools load no PDF assets
