# Calibration and verification notes

## Fixture calibration (task 7.1)

Synthetic fixtures were generated locally (not committed):

- `text.pdf` — 4-page vector-text PDF with embedded standard fonts (4,916 bytes).
- `scanned.pdf` — 4-page scan-like PDF with full-page JPEG images (827,406 bytes).
- `photos.pdf` — 3-page photo-heavy PDF with large JPEG photos (697,666 bytes).
- `shared.pdf` — 30-page PDF reusing one embedded JPEG across all pages (241,001 bytes).

Measured with `flattenPdfBytes` in headless Chrome (OffscreenCanvas + pdf.js) and
`buildPdfBytes` in the same browser:

| Fixture | Original | Lossless object streams | Baseline (no object streams) | Balanced 150 DPI / 0.65 | Smallest 110 DPI / 0.55 |
|---|---:|---:|---:|---:|---:|
| text | 4,916 | 4,924 | 8,652 | 1,963,211 | 1,104,074 |
| scanned | 827,406 | 827,406 | 828,502 | 232,598 | 129,627 |
| photos | 697,666 | 697,672 | 698,507 | 305,702 | 133,114 |
| shared | 241,001 | 241,009 | 251,648 | 1,681,763 | 835,359 |

Observations:

- Lossless export of the 30-page shared-resource fixture is 241,009 bytes versus
  241,001 bytes original (previously it grew per page), and the export test also
  asserts a single XObject reference across all pages.
- Balanced and smallest leave a clear size gap on real image content; scanned and
  photo-heavy files drop below the original, while vector text correctly falls
  back to the smaller original/baseline in the compressor.
- Initial values (`balanced`: 150 DPI, quality 0.65; `smallest`: 110 DPI, quality
  0.55) were kept in `src/lib/pdf/presets.ts`; no tuning change was needed.

## Verification and smoke test (tasks 7.2, 7.3)

- `npm test`: 9 test files, 48 tests passed.
- `npm run check`: svelte-check reported 0 errors and 0 warnings.
- `npm run build`: succeeded; `dist/` contains the separate `images.worker` chunk
  with no `pdfjs`/`pdf.worker` references, and the main index chunk has no PDF
  worker references.
- Production preview smoke test in headless Google Chrome, desktop (1280×800) and
  phone-sized emulation (375×812, touch enabled):
  - Home and Base64 loaded no PDF bundles, workers or pdf.js assets.
  - Deep links `#/pdf-compress` and `#/images-to-pdf` loaded their pages and marked
    the matching header link as current.
  - Compressor: invalid and password-protected PDFs rejected with pt-BR messages
    while keeping a previously loaded file; balanced default; flatten confirmation
    blocks until confirmed; balanced (227.1 KB) smaller than original (808 KB) and
    smallest smaller than balanced; lossless text PDF kept selectable text; equal
    or larger lossless result fell back to the unchanged original with the
    "já está otimizado" message; file picker and drag-and-drop both loaded files.
  - Images-to-PDF: camera input has `capture="environment"` and its change path
    added a photo; multiple file input preserved selection order; drag-and-drop
    added an image; thumbnails rendered; move-earlier and remove controls worked;
    invalid files were rejected in pt-BR without losing the list; generated PDF
    pages followed list order with portrait/landscape A4 dimensions, white
    margins, transparent PNG rendered white behind content, and an EXIF
    orientation-6 JPEG produced an upright portrait page.
  - Phone layout: five tool links plus Início wrap in the header, no horizontal
    scrolling on either new page, and all primary action buttons measured at 44 px
    or taller.
  - Offline: after warming assets, compressor and images-to-PDF generation
    completed with network disabled and zero network requests.
  - No uncaught page exceptions were observed.
- Limitation: the smoke test used headless browser emulation, so a physical phone
  camera app opening was not exercised directly; the camera input attributes and
  the capture-file handling path were verified.

## Follow-up: in-place image recompression

Research on browser-based PDF compressors showed the main lever is recompressing
embedded image streams in place (downsample/JPEG re-encode) instead of rasterizing
whole pages first. Text, fonts and vectors stay selectable; page flattening is kept
as a candidate for files whose images cannot be recompressed or when it produces the
smaller result.

Implemented in `src/lib/pdf/image-compress.ts` and wired into the PDF worker for the
balanced/smallest presets before page flattening:

- Recompresses embedded `DCTDecode` (JPEG) and `FlateDecode` (raw/PNG-predictor)
  `DeviceRGB`/`DeviceGray` 8-bit image XObjects, skipping alpha/mask/Decode and
  unsupported color spaces; only swaps an image when the new JPEG is smaller.
- Downsamples images to the preset's DPI cap and preserves the file metadata and
  editable/selectable text.
- Worker now chooses the smaller of the image-recompressed candidate and the
  flattened candidate, then applies the existing baseline/original size guard.

Additional measurements (balanced 150 DPI / 0.65 and smallest 110 DPI / 0.55):

| Fixture | Original | Image pass 150 | Flatten 150 | Image pass 110 | Flatten 110 |
|---|---:|---:|---:|---:|---:|
| scanned | 827,406 | 245,157 | 232,598 | 135,032 | 129,627 |
| photos | 697,666 | 445,230 | 305,702 | 129,432 | 133,114 |
| shared (30 pages, one JPEG) | 241,001 | 157,271 | 1,681,763 | 51,674 | 835,359 |
| png-photo (4.7 MB Flate image) | 4,748,217 | 67,118 | 54,285 | 33,046 | 29,333 |
| mixed text + photo, 4 pages | 931,973 | 597,025 | 725,355 | — | — |
| text-only | 4,916 | 8,652 (unchanged) | 1,963,211 | 8,652 (unchanged) | 1,104,074 |

The shared-resource, Flate-heavy and mixed text/photo files now shrink substantially
while keeping text selectable; text-only and already-optimized files still honestly
fall back to the unchanged original. Unit tests for candidate detection, PNG
predictor unfiltering and dimension bounding were added in
`src/lib/pdf/image-compress.test.ts`.
