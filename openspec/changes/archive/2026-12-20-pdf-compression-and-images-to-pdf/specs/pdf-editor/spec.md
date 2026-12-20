## ADDED Requirements

### Requirement: Export does not duplicate shared resources
When exporting pages, the editor SHALL copy resources shared between pages of the same source file (such as embedded fonts, images and color profiles) once instead of duplicating them for every exported page. Exporting all pages of a multi-page PDF without edits SHALL NOT multiply the file size through repeated copies of shared resources.

#### Scenario: Multi-page PDF with a shared resource does not grow per page
- **WHEN** the user adds a multi-page PDF where several pages share the same embedded image or font and exports all pages with lossless compression
- **THEN** the exported PDF contains a single copy of that shared resource and its size does not scale with the number of pages that use it

#### Scenario: Reordered pages still keep shared resources deduplicated
- **WHEN** the user reorders pages from the same source file and exports them with lossless compression
- **THEN** shared resources from that source appear only once in the exported PDF

## MODIFIED Requirements

### Requirement: Compression options with size guard
Export SHALL offer three fixed compression presets: lossless, balanced and smallest. The lossless preset SHALL keep text and vector content intact and selectable and SHALL NOT rasterize pages or lossily recompress embedded images. The balanced and smallest presets SHALL recompress supported embedded images in place at the preset's DPI and JPEG quality, preserving selectable text when that candidate wins, and SHALL also evaluate flattening pages to images, choosing the smaller candidate; the smallest preset SHALL be configured for a smaller output than balanced. Before flattening may run, the editor SHALL clearly warn the user that pages may be converted to images and text may stop being selectable and proceed only after confirmation. After export, the editor SHALL display the original and exported sizes and the preset used. If the selected preset produces a file larger than the equivalent export without compression, the editor SHALL deliver the smaller uncompressed result instead and indicate that the smaller result was kept.

#### Scenario: Lossless export keeps text selectable
- **WHEN** the user exports a text PDF with the lossless preset
- **THEN** the downloaded PDF still contains selectable text and is not larger than the uncompressed export

#### Scenario: Flatten mode requires confirmation
- **WHEN** the user chooses the balanced or smallest preset and starts an export
- **THEN** the editor shows a warning that pages may be converted to images and text may no longer be selectable, and only proceeds after the user confirms

#### Scenario: In-place image compression preserves text
- **WHEN** the user exports a PDF containing embedded JPEG or Flate images and selectable text with balanced or smallest, and the in-place image-recompressed candidate is smaller than the flattened candidate
- **THEN** the downloaded PDF is smaller and still contains selectable text

#### Scenario: Smallest preset is available alongside balanced
- **WHEN** the user opens the compression options
- **THEN** the editor offers the lossless, balanced and smallest presets, with lossless selected by default

#### Scenario: Larger compressed output falls back to smaller file
- **WHEN** the chosen compression preset produces a bigger file than the equivalent uncompressed export
- **THEN** the downloaded file is the smaller uncompressed result and the editor shows the size comparison and states that the smaller result was kept

#### Scenario: Export result reports the chosen preset
- **WHEN** an export finishes
- **THEN** the editor shows the original size, the exported size and which preset was used
