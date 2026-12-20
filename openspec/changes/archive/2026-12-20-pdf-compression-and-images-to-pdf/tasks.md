## 1. Shared PDF compression core

- [x] 1.1 Add `src/lib/pdf/presets.ts` defining the three presets (`lossless`, `balanced`, `smallest`) with initial DPI/quality values and pt-BR labels, plus `presets.test.ts` covering labels, flatten flags and defaults.
- [x] 1.2 Change `flattenPdfBytes` to accept render options derived from the selected preset instead of hardcoded scale/quality, keeping worker progress updates intact.
- [x] 1.3 Replace the worker `ExportMode` with a preset id and baseline mode (edited baseline vs. original bytes) across `protocol.ts`, `worker-client.ts` and `pdf.worker.ts`, adding tests where pure protocol/config helpers are involved.
- [x] 1.4 Fix `buildPdfBytes` in `export.ts` to copy each source's requested page occurrences in one per-source pass and place them in workspace order with additive rotation; add `export.test.ts` cases for shared-resource deduplication, order changes and duplicated pages.
- [x] 1.5 Generalize `chooseOutput` to pick the smallest among compressed candidate, baseline and optional original bytes, reporting fallback; extend `plan.test.ts` for original-bytes and equal-size cases.

## 2. PDF editor presets

- [x] 2.1 Update `src/pages/Pdf.svelte` compression controls to the three presets with lossless default, keep the confirmation warning for balanced/smallest that pages may be flattened, show the preset used in the result summary, and ensure controls wrap cleanly on phone widths.

## 3. Standalone PDF compressor tool

- [x] 3.1 Create `src/pages/PdfCompress.svelte`: single PDF picker/drop, inspect via the shared worker, balanced default preset, flatten confirmation warning that pages may be converted to images, progress, original/result sizes, download of the smaller result or unchanged original with the "já está otimizado" message, pt-BR errors for invalid/encrypted/memory failures, and touch-friendly layout.

## 4. Images-to-PDF core

- [x] 4.1 Add `src/lib/images-pdf/model.ts` pure list operations (add, remove, move earlier/later) and `model.test.ts` covering order, bounds and empty list behavior.
- [x] 4.2 Add `src/lib/images-pdf/layout.ts` with `fitImageOnA4` choosing portrait/landscape and fit rect with white margins; add `layout.test.ts` for landscape, portrait, square, extreme aspect ratios and formatting helpers.
- [x] 4.3 Add the images-to-PDF worker that imports only `pdf-lib` and canvas APIs, decodes images sequentially with EXIF orientation, bounds the long edge to 2048 px, flattens transparency onto white, encodes JPEG, embeds on A4 pages in list order and reports per-image progress/errors; include a unit test for any new pure processing helper.

## 5. Images-to-PDF page

- [x] 5.1 Create `src/pages/ImagesToPdf.svelte`: camera input with `capture="environment"`, multiple image file input, desktop drag-and-drop, thumbnail list, touch-friendly move-earlier/move-later/remove buttons, per-file decode errors preserving the list, progress and download; responsive layout with no hover-only controls.

## 6. Index, routing and documentation

- [x] 6.1 Extend `ROUTES`/`Tool` with `pdf-compress` and `images-to-pdf`, add home/nav entries in `tools.ts`, add icons in `ToolIcon.svelte`, lazy-load both pages in `App.svelte`, and update `router.test.ts` for the new routes.
- [x] 6.2 Update `README.md` tool list and remove delivered items from the roadmap in pt-BR.

## 7. Calibration and verification

- [x] 7.1 Build or record a small fixture set (text PDF, scanned PDF, photo-heavy PDF, multi-page PDF with a shared resource) and calibrate balanced/smallest DPI and JPEG quality in `presets.ts`; verify lossless export no longer multiplies size and adjust values only in config.
- [x] 7.2 Run `npm test`, `npm run check` and `npm run build`; confirm home/Base64 load no PDF assets and that the images-to-PDF bundle does not load `pdfjs-dist`/PDF worker assets.
- [x] 7.3 Manually smoke-test on desktop and a phone: file picker/drag-drop, camera capture, EXIF orientation, touch reorder/remove buttons, five-item header nav wrapping, flatten confirmation, offline use after assets load, and save the observations in the change notes.

## 8. In-place image recompression

- [x] 8.1 Add `src/lib/pdf/image-compress.ts` to walk PDF image XObjects, recompress supported `DCTDecode` and `FlateDecode` 8-bit `DeviceRGB`/`DeviceGray` streams in place with PNG predictor unfiltering and preset DPI dimension cap, skip masked/decoded/unsupported images and swap only when the new JPEG is smaller; add `image-compress.test.ts` covering candidate detection, predictor unfiltering and dimension bounds.
- [x] 8.2 Wire image recompression into the PDF worker for balanced/smallest before flattening, choose the smaller image/flatten candidate, report `images` progress and update editor/compressor warning copy; verify text, scanned, photo, shared-resource, Flate-heavy and mixed text+image fixtures, tests, check, build and browser smoke, recording measurements in `notes.md`.
