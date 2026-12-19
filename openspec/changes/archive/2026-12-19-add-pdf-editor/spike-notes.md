# pdf-lib spike notes (2026-12-19)

Checked with `pdf-lib@1.17.1` on synthetic PDFs plus a `qpdf`-encrypted file:

- **Page copy**: copying pages into a fresh document preserves page content and rotation plus link annotations attached to the page.
- **Metadata**: document metadata is not copied automatically with `copyPages`; the export code must read metadata from the sources and re-apply it explicitly.
- **Forms**: AcroForm fields are dropped when copying pages into a new document (field list was empty on the output).
- **Bookmarks/outlines**: page copying builds a new catalog and does not carry over outlines. Treat bookmarks/named destinations/embedded files as non-preserved; the UI warning stays accurate.
- **Rotation**: `copyPages` keeps the source page's rotation; apply workspace rotation additively to the copied page's existing rotation, not as an overwrite.
- **Encrypted PDFs**: `PDFDocument.load` throws an `Error` whose message contains `is encrypted` for a password-protected PDF. Classify by that message and reject the file before adding pages.

No warning-text change needed beyond mentioning bookmarks, forms and links.
