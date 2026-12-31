# images-to-pdf Specification

## Purpose

A browser-only tool that turns images chosen from a phone camera, gallery or files into a single downloadable PDF without uploading anything.

## Requirements

### Requirement: Add images from camera and files
The tool SHALL let the user add images through a camera action and a file action. On mobile devices the camera action SHALL open the device camera for taking a photo. The file action SHALL allow selecting one or more image files from the device or gallery. On desktop the tool SHALL also accept images dropped onto the page. Images the browser cannot decode, or files that are not images, SHALL be rejected with a Brazilian Portuguese error message without discarding images already in the list. Adding images SHALL NOT upload their contents anywhere.

#### Scenario: Taking a photo on mobile
- **WHEN** the user activates the camera action on a mobile device
- **THEN** the device camera opens and the captured photo is added to the image list

#### Scenario: Selecting multiple images
- **WHEN** the user selects several image files with the file action
- **THEN** all decodable images are added to the list in the order selected

#### Scenario: Unsupported image is rejected without losing the list
- **WHEN** the list already contains images and the user adds a file the browser cannot decode
- **THEN** the tool shows a Brazilian Portuguese error message and keeps the existing images unchanged

### Requirement: Review, reorder and remove images
The tool SHALL show a thumbnail for each added image and SHALL let the user select which images are included, move an image earlier or later, rotate it by 90 degrees, duplicate it, and remove it. Selection SHALL be offered per image and through select-all, clear-selection, and numeric range controls. Reordering and removal SHALL be possible with touch-friendly buttons, without relying on drag-and-drop or hover; drag-and-drop MAY be offered as an additional desktop shortcut. Every added image SHALL start selected. The generated PDF SHALL include only the selected images and SHALL follow the list order, and generation SHALL be disabled when the list is empty or no image is selected.

#### Scenario: Reordering images
- **WHEN** the list contains images A, B and C and the user moves C before A
- **THEN** the list becomes C, A, B and the exported PDF contains those pages in that order

#### Scenario: Reordering with touch controls
- **WHEN** the user is on a touch-only device
- **THEN** each image offers buttons to move earlier, move later, rotate, duplicate and remove it without requiring drag-and-drop

#### Scenario: Desktop drag reorder
- **WHEN** the user drags an image card onto another card position on desktop
- **THEN** the list reorders to place the dragged image at the target position

#### Scenario: Selecting a subset or range
- **WHEN** the user unchecks an image or applies the range "2-3, 5"
- **THEN** only the matching images stay selected, the selected count updates, and the PDF includes only the selected images

#### Scenario: Rotating and duplicating an image
- **WHEN** the user rotates an image and duplicates it
- **THEN** the rotated preview turns 90 degrees, the duplicate appears immediately after the original and is selected, and export uses both entries

#### Scenario: Removing the last image
- **WHEN** the user removes all images from the list
- **THEN** the tool shows its empty state and disables PDF generation

### Requirement: Generate PDF with A4 pages
The tool SHALL generate one PDF page per selected image in list order. Each page SHALL be A4 portrait or landscape according to the image's oriented aspect ratio after any user rotation, with white margins and the image fitted inside the page preserving its aspect ratio, without cropping or stretching. The tool SHALL apply the image's EXIF orientation so photos taken on phones are not rotated incorrectly and SHALL render transparent areas over a white background.

#### Scenario: Portrait and landscape pages
- **WHEN** the user adds a portrait photo and a landscape photo and generates the PDF
- **THEN** the PDF has a portrait A4 page containing the portrait photo and a landscape A4 page containing the landscape photo, each fitted with white margins and preserved proportions

#### Scenario: Only selected images are exported
- **WHEN** the list contains three images but only two are selected and the user generates the PDF
- **THEN** the PDF has exactly two pages in list order for the selected images

#### Scenario: User rotation is applied
- **WHEN** the user rotates a portrait image by 90 degrees and generates the PDF
- **THEN** the image renders rotated on a landscape A4 page with preserved proportions

#### Scenario: Phone photo orientation is preserved
- **WHEN** the user adds a photo whose pixels are stored rotated with an EXIF orientation tag
- **THEN** the PDF page shows the photo in its intended upright orientation

#### Scenario: Transparent image gets a white background
- **WHEN** the user adds a PNG with transparent areas and generates the PDF
- **THEN** the transparent areas appear white in the PDF

### Requirement: Download and error handling
The tool SHALL show progress while generating the PDF and SHALL offer the generated PDF for download once ready. If a single image cannot be processed, the tool SHALL report a Brazilian Portuguese error identifying the image without crashing, and the user SHALL be able to remove it and generate the PDF from the remaining images. Very large photos SHALL be bounded to a maximum pixel dimension during processing so the tool remains usable within mobile memory limits.

#### Scenario: Successful download
- **WHEN** the image list has selected images and generation finishes
- **THEN** the tool offers a PDF file for download containing all selected images in order

#### Scenario: Oversized photo is bounded
- **WHEN** the user adds a photo with a dimension beyond the processing limit
- **THEN** the photo is scaled down preserving its aspect ratio and the PDF is still generated without exhausting memory

### Requirement: Clear image list
The Images-to-PDF tool SHALL offer a "Limpar" control when images or an error are present. Activating it SHALL remove all images, revoke preview URLs, clear selection, range input, generated result, errors and progress, and return to the empty invitation with PDF generation disabled. The control SHALL be disabled while images are being added or a PDF is being generated.

#### Scenario: Clear after adding images
- **WHEN** the user has added images and activates Limpar
- **THEN** the empty-state invitation is shown, no images remain, and the Gerar PDF action is disabled

#### Scenario: Clear after generating a PDF
- **WHEN** a generated PDF result is shown and the user activates Limpar
- **THEN** the result download disappears and the page returns to the empty state

### Requirement: Desktop and mobile operation
The tool SHALL work on both desktop and mobile browsers with a responsive layout. All primary actions SHALL be reachable by touch and visible without hover, and the page SHALL not rely on drag-and-drop as the only way to add or reorder images.

#### Scenario: Using the tool on a phone
- **WHEN** the user opens the tool on a phone-sized screen
- **THEN** the camera and file actions, image list, reorder/remove buttons and download action are usable by touch without horizontal scrolling

### Requirement: Local-only execution and offline operation
The tool SHALL perform image reading, rendering and PDF generation entirely in the browser. It SHALL NOT send images or any user data to a server, use cookies, accounts or analytics, or load processing scripts or assets from a CDN. After its assets are loaded, it SHALL work with the network disabled.

#### Scenario: Works offline after assets load
- **WHEN** the user loads the tool, disables the network and generates a PDF from images
- **THEN** PDF generation completes with no network requests carrying image data

#### Scenario: No image-to-PDF assets on unrelated tools
- **WHEN** the user opens the home page, the Base64 tool or the PDF editor without opening the images-to-PDF tool
- **THEN** the browser does not load the images-to-PDF page bundle
