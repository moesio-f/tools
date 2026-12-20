## Why

The PDF editor works, but exporting even an unchanged PDF often produces a file many times larger than the input, and its only compression choices are a mild structural rewrite and an aggressive hidden flatten setting. Users who just want a smaller PDF must navigate the editor, and there is no way to turn photos taken on a phone into a PDF.

## What Changes

- Fix the editor's export size blow-up by preserving shared page resources per source file and by offering three fixed compression presets: lossless (keeps selectable text and re-saves with compact object streams), balanced and smallest (recompress supported embedded JPEG/Flate images in place first, then evaluate flattening pages to images and keep whichever candidate is smaller; flattening requires confirmation that pages may become images). The compressed output still falls back to the smaller baseline when it is not smaller.
- Add a standalone PDF compressor page (`src/pages/PdfCompress.svelte`, entry on the home index): one PDF in, choose a preset (balanced by default), compress and download. It never returns a file larger than the original; when nothing improves it offers the unchanged original with a clear message.
- Add a pictures-to-PDF page (`src/pages/ImagesToPdf.svelte`, entry on the home index): add photos from a mobile camera or from gallery/files on any device, reorder or remove them, and download a PDF with one A4 page per image, auto portrait/landscape, white margins and preserved aspect ratio.
- Make both new tools and the editor work on desktop and mobile: touch-friendly reorder buttons alongside drag-and-drop, responsive layouts, no hover-only actions, and local-only execution with no new dependencies.
- Update the home index and header navigation with separate entries for the two new tools.

## Capabilities

### New Capabilities

- `pdf-compressor`: single-file PDF compression page with preset selection, before/after size reporting, never-larger guarantee and original-file download fallback.
- `images-to-pdf`: photo/image to PDF converter with camera and file inputs, list reordering and removal, EXIF-aware decoding and A4 page fitting.

### Modified Capabilities

- `pdf-editor`: compression requirement changes from two modes to three fixed presets, with resource-preserving export that avoids duplicating shared objects per page and in-place embedded image recompression before optional page flattening.
- `tool-index`: home menu and header navigation add entries for PDF compressor and images-to-PDF, and routes include `#/pdf-compress` and `#/images-to-pdf`.

## Impact

Affected pages: `src/pages/Pdf.svelte`, new `PdfCompress.svelte` and `ImagesToPdf.svelte`; shared PDF engine under `src/lib/pdf/` (export, flatten, image recompression, worker protocol); new pure image-to-PDF helpers under `src/lib/images-pdf/`; `src/lib/tools.ts`; `src/lib/state/router.svelte.ts`; `src/App.svelte`; README. No new dependencies: `pdf-lib`, `pdfjs-dist`, Canvas/OffscreenCanvas and file input APIs cover all needs.

## Non-goals

- Batch compression into ZIP archives.
- Custom DPI/quality sliders or "auto smallest" preset selection.
- Editing pages inside the compressor or images-to-PDF tools.
- Decoding HEIC when the browser itself cannot decode it.
- Font subsetting for text-only PDFs.
- In-place recompression of unsupported image encodings (JPEG 2000, CCITT/JBIG2, CMYK or masked/alpha images).
- Changing the Base64 or QR tools.
