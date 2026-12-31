# pdf-compressor Specification

## Purpose

A browser-only page that compresses a single PDF with a chosen quality preset and downloads the smaller result, without uploading the document or requiring the user to edit pages.

## Requirements

### Requirement: Compress a single PDF
The PDF compressor SHALL accept one PDF file chosen from the device or dropped onto the page, inspect it and make it available for compression. Files that are not valid PDFs SHALL be rejected with an error message in Brazilian Portuguese without losing a previously loaded file. Password-protected PDFs SHALL be rejected with a clear message stating that encrypted PDFs are not supported. Compressing SHALL NOT upload the document anywhere.

#### Scenario: Loading a valid PDF
- **WHEN** the user selects a valid PDF file
- **THEN** the page shows the file name and original size and enables the compression action

#### Scenario: Invalid file is rejected
- **WHEN** the user selects a file that is not a valid PDF
- **THEN** the page shows a Brazilian Portuguese error message and does not start compression

#### Scenario: Encrypted PDF is rejected
- **WHEN** the user selects a password-protected PDF
- **THEN** the page shows a Brazilian Portuguese message saying encrypted PDFs are not supported

### Requirement: Preset selection and confirmation
The compressor SHALL offer the lossless, balanced and smallest presets, with balanced selected by default. The lossless preset SHALL keep text and vector content selectable and SHALL NOT rasterize pages or lossily recompress embedded images. The balanced and smallest presets SHALL recompress supported embedded images in place at the preset's DPI and JPEG quality, preserving selectable text when that candidate wins, and SHALL also evaluate flattening pages to images; they SHALL use whichever candidate is smaller. Before compressing with balanced or smallest, the compressor SHALL show a warning that pages may be converted to images and text may no longer be selectable, proceeding only after the user confirms.

#### Scenario: Balanced preset is the default
- **WHEN** the page opens
- **THEN** the balanced preset is selected

#### Scenario: Flatten preset requires confirmation
- **WHEN** the user chooses balanced or smallest and starts compression
- **THEN** the page shows a warning that pages may become images and text may no longer be selectable, and only compresses after confirmation

#### Scenario: Lossless preset does not rasterize
- **WHEN** the user compresses a text PDF with the lossless preset
- **THEN** the resulting PDF still contains selectable text

#### Scenario: In-place image compression preserves text
- **WHEN** the user compresses a PDF containing embedded JPEG or Flate images and selectable text with balanced or smallest, and the in-place image-recompressed candidate is smaller than the flattened candidate
- **THEN** the resulting PDF is smaller than the original and still contains selectable text

### Requirement: Never return a larger file
The compressor SHALL compare the compressed result with the original input file. When the compressed result is smaller, it SHALL offer the compressed file for download. When the result is not smaller than the original, it SHALL keep the original unchanged, show a Brazilian Portuguese message that the file is already optimized, and offer the original file for download at its original size. The compressor SHALL NOT offer a downloadable result larger than the original.

#### Scenario: Compression reduces the file
- **WHEN** the chosen preset produces a file smaller than the original
- **THEN** the page shows the original and compressed sizes and offers the compressed PDF for download

#### Scenario: Compression does not reduce the file
- **WHEN** the chosen preset produces a file equal to or larger than the original
- **THEN** the page shows that the file is already optimized and offers the unchanged original PDF for download

### Requirement: Desktop and mobile operation
The compressor SHALL work on both desktop and mobile browsers: it SHALL provide a file picker button as well as drag-and-drop, SHALL keep all actions reachable by touch without hover, and SHALL show progress while compressing a large file.

#### Scenario: Using the compressor on a phone
- **WHEN** the user opens the compressor on a phone-sized screen and selects a PDF with the file picker
- **THEN** the file loads, compression can be started and the download action is reachable with one tap

### Requirement: Local-only execution and offline operation
The compressor SHALL perform all PDF processing entirely in the browser. It SHALL NOT send documents or any user data to a server, use cookies, accounts or analytics, or load PDF processing scripts or assets from a CDN. After its assets are loaded, it SHALL work with the network disabled, and PDF-specific assets SHALL load only when the user opens a PDF tool rather than on unrelated pages.

#### Scenario: Works offline after assets load
- **WHEN** the user loads the compressor, disables the network and compresses a PDF
- **THEN** compression completes with no network requests carrying document data

#### Scenario: No PDF assets on unrelated tools
- **WHEN** the user opens the home page or the Base64 tool
- **THEN** the browser does not load PDF-specific script bundles, workers or font assets

### Requirement: Clear loaded PDF
The PDF compressor SHALL offer a "Limpar" control when a PDF is loaded or an error is present. Activating it SHALL remove the loaded source from the worker, clear the compression result and its download URL, errors, drag state, and restore the balanced preset, returning the page to its empty dropzone with compression disabled. The control SHALL be disabled while a file is loading or compression is running.

#### Scenario: Clear and load another PDF
- **WHEN** a PDF is loaded and the user activates Limpar
- **THEN** the loaded file and any result disappear, the balanced preset is selected, and another PDF can be loaded

#### Scenario: Clear disabled while compressing
- **WHEN** compression is in progress
- **THEN** the Limpar control is disabled
