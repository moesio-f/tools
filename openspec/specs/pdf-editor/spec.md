# pdf-editor Specification

## Purpose

A browser-only PDF workspace that merges, reorganizes, extracts and compresses PDF files entirely on the user's device, without uploading documents to any server.

## Requirements

### Requirement: Add and combine PDF files
The PDF editor SHALL accept one or more PDF files chosen by the user and expand each into its pages in the workspace, preserving input order and each page's source. Files that are corrupt, unreadable, or not PDFs SHALL be rejected with an error message in Brazilian Portuguese without discarding pages already in the workspace. Password-protected PDFs SHALL be rejected with a clear message stating that encrypted PDFs are not supported. Adding files SHALL NOT upload their contents anywhere.

#### Scenario: Adding multiple files merges their pages
- **WHEN** the user adds `a.pdf` with 2 pages and `b.pdf` with 3 pages to an empty workspace
- **THEN** the workspace shows 5 pages in order: the 2 pages of `a.pdf` followed by the 3 pages of `b.pdf`

#### Scenario: Unsupported file is rejected without losing the workspace
- **WHEN** the workspace already contains pages and the user adds a file that is not a valid PDF
- **THEN** the editor shows a Brazilian Portuguese error message and keeps the existing workspace unchanged

#### Scenario: Encrypted PDF is rejected
- **WHEN** the user adds a password-protected PDF
- **THEN** the editor shows a Brazilian Portuguese message saying encrypted PDFs are not supported and adds no pages from that file

### Requirement: Page previews
For every page in the workspace the editor SHALL show a thumbnail preview of that page so the user can identify it while organizing pages.

#### Scenario: Pages are previewed after adding files
- **WHEN** a valid PDF is added to the workspace
- **THEN** each page displays a thumbnail rendering of its content, reflecting any rotation applied in the workspace

#### Scenario: Thumbnail failure does not block operations
- **WHEN** a page's thumbnail cannot be rendered
- **THEN** the page remains listed and can still be reordered, rotated, selected, deleted or exported

### Requirement: Reorganize pages
The editor SHALL let the user reorder, rotate, duplicate and delete pages in the workspace. Rotation SHALL be applied in multiples of 90 degrees. Every operation SHALL immediately update the page list and preview. Deleting all pages SHALL leave an empty workspace with export disabled.

#### Scenario: Reordering pages
- **WHEN** the user moves page 3 before page 1
- **THEN** the workspace order becomes pages 3, 1, 2 and exporting uses this new order

#### Scenario: Rotating a page
- **WHEN** the user rotates a page by 90 degrees
- **THEN** its preview and exported version are rotated 90 degrees clockwise

#### Scenario: Deleting the last page
- **WHEN** the user deletes all pages from the workspace
- **THEN** the workspace shows its empty state and the export action is disabled

### Requirement: Select and export pages
The editor SHALL let the user choose all pages, a subset, or a range of pages and export the chosen pages as a single PDF. Export SHALL follow the workspace order and include rotations and deletions, so splitting a document is possible by exporting a range and then exporting the remaining pages. Export SHALL be disabled when no page is selected or when the workspace is empty.

#### Scenario: Export a page range
- **WHEN** the workspace has 5 pages and the user selects pages 2 through 4 and exports
- **THEN** a single PDF is downloaded containing pages 2, 3 and 4 in workspace order

#### Scenario: Export disabled without selection
- **WHEN** the workspace has pages but none is selected
- **THEN** the export action is disabled

#### Scenario: Splitting by exporting twice
- **WHEN** the user exports pages 1 through 2 and then exports pages 3 through 4 of the same workspace
- **THEN** two PDFs are downloaded, together containing all four pages in order

### Requirement: Compression options with size guard
Export SHALL offer a lossless compression mode that keeps text and vector content intact, and a separate flatten-to-image mode that clearly warns the user that pages become images and text stops being selectable before the user confirms it. After export, the editor SHALL display the original and exported sizes. If the selected compression mode produces a file larger than the equivalent export without that compression mode, the editor SHALL deliver the smaller uncompressed result instead and indicate that the smaller result was kept.

#### Scenario: Lossless export keeps text selectable
- **WHEN** the user exports a text PDF with lossless compression
- **THEN** the downloaded PDF still contains selectable text and is not larger than the uncompressed export

#### Scenario: Flatten mode requires confirmation
- **WHEN** the user chooses flatten-to-image compression
- **THEN** the editor shows a warning that pages will be converted to images and text will no longer be selectable, and only proceeds after the user confirms

#### Scenario: Larger compressed output falls back to smaller file
- **WHEN** the chosen compression mode produces a bigger file than the equivalent uncompressed export
- **THEN** the downloaded file is the smaller uncompressed result and the editor shows the size comparison and states that the smaller result was kept

### Requirement: Document features warning and metadata
The exported PDF SHALL preserve document metadata from the input files when available. Before exporting, the editor SHALL warn the user that bookmarks, forms and links may be dropped when pages are combined or reorganized.

#### Scenario: Metadata preserved on export
- **WHEN** a PDF with title and author metadata is exported
- **THEN** the exported PDF keeps that title and author metadata

#### Scenario: Warning about dropped features
- **WHEN** the workspace contains at least one page
- **THEN** the editor displays a warning that bookmarks, forms and links may not be preserved on export

### Requirement: Local-only execution and offline operation
The PDF editor SHALL perform file reading, preview rendering, page assembly and compression entirely in the browser. It SHALL NOT send documents or any user data to a server, use cookies, accounts or analytics, or load PDF processing scripts or assets from a CDN. After its assets are loaded, the editor SHALL work with the network disabled. Assets specific to the PDF editor SHALL load on demand when the user opens the PDF tool rather than on unrelated pages.

#### Scenario: Works offline after assets load
- **WHEN** the user loads the PDF editor, disables the network, and then adds and exports a PDF
- **THEN** previews and export complete successfully with no network requests carrying document data

#### Scenario: No PDF assets on unrelated tools
- **WHEN** the user opens the home page or the Base64 tool
- **THEN** the browser does not load the PDF-specific script bundles, worker or font assets
