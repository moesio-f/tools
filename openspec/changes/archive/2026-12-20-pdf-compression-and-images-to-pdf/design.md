## Context

See `proposal.md` for motivation and the delta specs under `specs/` for the required behavior.

Current state relevant to the design:

- The PDF editor already runs PDF assembly and flattening in a module worker (`src/lib/pdf/worker-client.ts` + `pdf.worker.ts`), with pure helpers in `plan.ts` and `export.ts`.
- `buildPdfBytes` in `src/lib/pdf/export.ts` calls `output.copyPages(source, [pageIndex])` inside the page loop. `pdf-lib` creates a new `PDFObjectCopier` per `copyPages` call and only deduplicates within one call, so shared resources are copied again for every page.
- `flatten.ts` hardcodes `FLATTEN_SCALE = 1.5` (≈108 DPI) and `JPEG_QUALITY = 0.8`; there is no preset type or shared configuration.
- `chooseOutput` compares the compressed candidate only with the rewritten baseline, not with the original input bytes.
- Routing and the tool index are centralized in `src/lib/state/router.svelte.ts`, `src/lib/tools.ts` and `App.svelte`; PDF pages are lazy-loaded.
- The app ships as a static GitHub Pages SPA; no backend/CND assets, existing dependencies are `pdf-lib`, `pdfjs-dist` and `qrcode`.

## Goals / Non-Goals

**Goals:**

- Remove per-page duplication of shared PDF resources while keeping workspace order, rotation and duplicated-page behavior.
- Introduce one preset model reused by the editor and the standalone compressor, without adding dependencies.
- Keep PDF processing off the main thread and keep PDF.js heavy assets from loading for the images-to-PDF page.
- Reduce image-heavy PDFs by recompressing supported embedded images in place, preserving selectable text when that candidate is smaller, with page flattening evaluated as an alternative.
- Provide touch-friendly reordering/removal and file/camera inputs that work on desktop and mobile.
- Prevent a compressed output from ever being larger than the source in the standalone compressor.

**Non-Goals:**

- Font subsetting for text-only PDFs (would need a shaping/font library compiled to WebAssembly).
- In-place recompression of unsupported image encodings such as JPEG 2000, CCITT/JBIG2, CMYK, 16-bit, indexed palettes or alpha/masked images.
- Batch PDF compression/ZIP generation, custom DPI/quality controls or a HEIC decoder.
- Changing the existing editor's page model beyond the export path.

## Decisions

### Compression presets as pure configuration

Add `src/lib/pdf/presets.ts` with a `CompressionPreset` type (`'lossless' | 'balanced' | 'smallest'`) and a readonly configuration record. Initial values, to be calibrated with real fixtures:

| id | in-place images | flatten | DPI | JPEG quality |
|---|---|---|---|---|
| `lossless` | no | no | — | — |
| `balanced` | yes | yes | 150 | 0.65 |
| `smallest` | yes | yes | 110 | 0.55 |

DPI and JPEG quality apply to both the in-place image dimension cap and the flatten
renderer. `flatten.ts` accepts render options (scale derived from DPI, quality)
instead of constants. The worker protocol `ExportMode` becomes a preset id plus an
optional baseline mode (edited baseline vs. original input bytes), so the editor and
compressor share one worker and one `chooseOutput` selection. `chooseOutput` picks the
smallest among [compressed candidate, baseline, optional original bytes] and reports
whether the result fell back rather than the compressed candidate.

Alternative considered: separate worker/code for the compressor. Rejected because it duplicates the export pipeline and risks the two tools disagreeing on size guards.

### In-place image recompression before flattening

Add `src/lib/pdf/image-compress.ts` to walk the PDF object graph through `pdf-lib`'s
low-level context and find image XObjects (`PDFRawStream` with `/Subtype /Image`)
whose single filter is `DCTDecode` (JPEG) or `FlateDecode` (raw pixels with optional
PNG predictors), with 8-bit `DeviceRGB` or `DeviceGray` color spaces. Skip images
carrying `SMask`, `Mask`, `Decode` or `ImageMask`, as well as unsupported color
spaces, filters, bit depths and TIFF predictors so existing rendering is never
changed incorrectly.

For each candidate, decode the image in the worker (`createImageBitmap` for JPEG,
`DecompressionStream('deflate')` plus PNG predictor reversal for Flate), cap the long
edge at an A4 page rendered at the preset DPI (`841.89 / 72 * dpi` px), draw on a
white `OffscreenCanvas`, and encode JPEG at the preset quality. Replace the stream
dictionary and contents under the same object reference only when the new JPEG is
strictly smaller than the original stream, so text, fonts, vectors and metadata stay
intact.

For the balanced and smallest presets, the worker first runs this pass on the edited
baseline (reporting progress with stage `images`), also runs the flatten pass (stage
`export`), and uses the smaller of [image-recompressed bytes, flattened bytes] as the
compressed candidate before `chooseOutput` compares it with the baseline and optional
original bytes. The lossless preset skips lossy image recompression. The flatten
confirmation warning says pages **may** become images and text may stop being
selectable, since the image-recompressed candidate can win and keep text selectable.

Alternative considered: make page rasterization the only balanced/smallest pipeline.
Rejected because it replaces compact text and vectors with full-page bitmaps, often
producing a larger file and losing selectable text; it remains useful as a candidate
and fallback for scans and unsupported image encodings.

### Deduplicate shared resources per source

Group requested page occurrences by `sourceId`, call `output.copyPages(source, indicesWithDuplicates)` once per source, then place the returned pages in workspace order and apply additive rotation. `pdf-lib` clones each page dict but reuses the copier's cached indirect objects across the whole call, so shared fonts/images are embedded once while duplicated workspace pages still become distinct page objects.

Alternative considered: cache copied `PDFPage` objects per source/page and add the same object twice. Rejected because referencing the same page object twice in the PDF page tree is invalid for duplicated pages.

### Standalone compressor reuses the PDF worker

`src/pages/PdfCompress.svelte` is lazy-loaded like the editor and uses `PdfWorkerClient` with a single source. Flow: pick/drop one file → inspect/load in worker → choose preset (balanced default) → confirm flatten warning when needed → compress → show original/candidate sizes and a download button. When the candidate is not smaller, the worker returns the original source bytes as the result (or the client keeps them) so the page offers the unchanged original with the "already optimized" message. The page does not expose page selection, thumbnails or metadata editing.

### Images-to-PDF as a separate, PDF.js-free module

Create `src/lib/images-pdf/` with:

- Pure helpers for list operations (`add/remove/move`) and A4 layout math (`fitImageOnA4`), unit-tested in Vitest. A4 is 595.28 × 841.89 pt; each image chooses portrait or landscape orientation from its oriented aspect ratio and is fitted inside with a 24 pt white margin, preserving aspect ratio.
- A dedicated small worker (`images.worker.ts`) that imports only `pdf-lib` and canvas APIs — not `pdfjs-dist` or `pdf.worker` — so opening this tool does not load PDF preview assets. It processes blobs sequentially: `createImageBitmap(blob, { imageOrientation: 'from-image' })`, downscale so the long edge is at most 2048 px, draw on a white OffscreenCanvas, encode JPEG at quality ~0.85, then `embedJpg` on an A4 page. Sequential processing bounds peak memory; the worker reports progress per image.
- A page (`src/pages/ImagesToPdf.svelte`) that stores the ordered list with object-URL thumbnails, exposes separate "Tirar foto" (`<input type="file" accept="image/*" capture="environment">`) and "Adicionar fotos" (`multiple`, no capture) controls, desktop drag-and-drop and explicit move-earlier/move-later/remove buttons. Unsupported/undecodable files produce per-image pt-BR errors while keeping the rest. Download uses a blob URL like the PDF editor.

Alternative considered: run the conversion on the main thread without a worker. Rejected because JPEG encoding and PDF assembly of many photos can block the UI on low-end phones. If OffscreenCanvas is unavailable, fail with a clear message consistent with existing flatten behavior rather than silently degrading.

### Routing, index and navigation

Extend `ROUTES` and the `Tool` route union with `pdf-compress` and `images-to-pdf`; add entries to `TOOLS` and map them to new icons in `ToolIcon.svelte`. `App.svelte` lazy-loads each new page on navigation, matching the PDF editor pattern. Home cards and header links are separate entries; the existing wrapping header layout is kept, with the new pages using touch targets of at least ~44 px and no hover-only actions. README tools list and page copy are updated in pt-BR.

### Testing approach

- Pure unit tests cover preset configuration, baseline selection with original bytes, grouping/copying order, image list operations, A4 fit/orientation math, image candidate detection, PNG predictor unfiltering and image dimension bounds.
- Add a fixture-based export test where multiple pages share an embedded resource and assert the lossless export does not grow proportionally with page count and preserves order/rotation.
- Add fixture measurements for text, scanned, photo-heavy, shared-resource, Flate-heavy and mixed text+image PDFs, recording image-recompression versus flatten sizes in the change notes.
- Canvas-dependent image re-encoding, flattening and photo decoding are validated with a browser/mobile smoke test because Vitest runs in Node without OffscreenCanvas.

## Risks / Trade-offs

- **[Preset sizes are guesses until calibrated]** → Add a calibration task using real text, scanned, photo-heavy and mixed PDFs before locking DPI/quality defaults; keep values in one config file so tuning does not touch UI or worker protocol.
- **[Rasterizing text hurts legibility and selectability]** → Lossless is the editor default; balanced/smallest try in-place image recompression first and keep the smaller candidate against flattening; flattening still requires warning/confirmation, `smallest` uses lower DPI/quality than `balanced`, and the result reports the preset used.
- **[Unsupported image encodings cannot be recompressed in place]** → Skip them safely so rendering stays valid and let page flattening act as the fallback for scans/unsupported formats; text-only PDFs still fall back to the original unchanged because font subsetting is out of scope.
- **[Mobile browsers can run out of memory on many large photos/PDFs]** → Process sequentially in workers, downscale images to a 2048 px long edge, transfer buffers, revoke object URLs, and surface memory errors in pt-BR.
- **[Browser cannot decode HEIC/unsupported formats]** → Reject only that file with a clear pt-BR message; do not add a decoder dependency.
- **[HTML drag-and-drop does not work on touch]** → Always render move buttons; treat drag as a desktop enhancement only.
- **[OffscreenCanvas/createImageBitmap availability on older browsers]** → Already required by PDF flattening; detect failure and show a clear error rather than producing a broken PDF.

## Migration Plan

No persisted data or external API changes. Add the new tools and presets in code, update `TOOLS`/`ROUTES`, lazy routes and README, then deploy via the existing static GitHub Pages workflow. Rollback is a normal revert of the change commit; existing `#/pdf` links remain valid.

## Open Questions

- Exact DPI/JPEG values for balanced and smallest will be refined during fixture calibration without changing the preset ids, specs or page flows.
