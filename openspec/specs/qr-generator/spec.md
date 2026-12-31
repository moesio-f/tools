# qr-generator Specification

## Purpose

QR code generator for arbitrary text with a fixed center icon pool and PNG download. Everything runs locally.

## Requirements

### Requirement: QR from free text
The system SHALL generate a QR code for arbitrary user text (URLs, Wi-Fi strings, plain text, anything encodable) and update the preview live as the input changes. The preview SHALL be dark modules on a light background with a quiet zone around the code.

#### Scenario: Live preview
- **WHEN** the user types into the text field
- **THEN** the QR preview updates to encode the current text

#### Scenario: Empty input
- **WHEN** the text field is empty
- **THEN** no QR preview is rendered and no error is shown

### Requirement: Center icon from a fixed pool
The system SHALL offer a small predefined icon pool drawn in code, plus a "Nenhum" option, with "Nenhum" as the default. Selecting an icon SHALL overlay it on a light patch at the center of the QR. The pool is fixed: the system SHALL NOT accept uploaded icons. Every pool icon SHALL keep the QR scannable by a standard phone camera.

#### Scenario: Icon selection
- **WHEN** the user picks the dinossauro icon while "https://example.com" is in the field
- **THEN** the preview shows the QR with the dinossauro icon at its center and a phone camera still resolves the text

#### Scenario: No icon
- **WHEN** "Nenhum" is selected
- **THEN** the preview is a plain QR with no center overlay

#### Scenario: Every pool icon stays scannable
- **WHEN** the user generates a QR with each icon in the pool
- **THEN** every rendered QR resolves to its original text when scanned by a phone camera

### Requirement: Icon overlay keeps the code recoverable
The system SHALL generate every QR with error correction level H and SHALL blank out the modules underneath the icon patch instead of drawing the icon over them. The icon patch SHALL cover at most a fifth of the QR width. With "Nenhum", the code SHALL still use level H.

#### Scenario: Known text with icon
- **WHEN** any pool icon is active
- **THEN** the modules intersecting the icon patch render blank and the rest encode the input with level H error correction

### Requirement: PNG download
The system SHALL provide a download action that saves the current QR, including the center icon, as a PNG image file at the output size and styling selected by the user. The output size options SHALL be 256, 512, 1024 and 2048 pixels square. The saved icon SHALL be rendered from its vector source at the target size so it stays crisp, and SHALL preserve its intended aspect ratio and SHALL NOT be stretched, squashed, or distorted. The filename SHALL be derived from the change, not from the encoded text.

#### Scenario: Download
- **WHEN** a QR is rendered and the user activates download
- **THEN** a PNG file is saved with the exact QR shown in the preview at the selected output size

#### Scenario: Download with icon
- **WHEN** the user downloads while an icon is active
- **THEN** the saved PNG includes the icon patch, the icon is crisp at the chosen output size, and it keeps its original proportions without stretching or squashing

#### Scenario: Download honors appearance choices
- **WHEN** the user selects rounded modules, rounded corners, a margin of 2 and size 512, then downloads
- **THEN** the saved 512×512 PNG has those same styling choices

### Requirement: QR styling controls
The generator SHALL offer controls to configure the QR appearance before download: output image size (256, 512, 1024 or 2048 pixels, default 1024), quiet-zone margin from 0 to 8 modules (default 4), module shape (square or rounded, default square), and outer corner style (square or rounded, default square). Changing any control SHALL update the live preview. The margin control SHALL show the current value in modules and a short Brazilian Portuguese hint that 4 or more modules helps scanning.

#### Scenario: Defaults
- **WHEN** the user opens the QR code page
- **THEN** the styling controls show size 1024, margin 4, square modules, and square corners

#### Scenario: Live styling updates
- **WHEN** the user selects rounded modules, rounded outer corners, or changes the margin slider
- **THEN** the preview updates immediately to show that appearance

#### Scenario: Rounded corners clip the code
- **WHEN** the user selects rounded outer corners
- **THEN** the preview and downloaded PNG have transparent rounded corners with no square corner pixels outside the rounded shape

### Requirement: Capacity and input errors
The system SHALL report an inline error in Brazilian Portuguese when the input exceeds what a QR code can encode, and SHALL keep the app usable (no crash) so the user can shorten the text. An input of only whitespace SHALL be treated as empty.

#### Scenario: Text too long
- **WHEN** the user pastes more text than a QR code can encode
- **THEN** an inline Portuguese error explains it and no preview is rendered

#### Scenario: Whitespace-only input
- **WHEN** the field contains only spaces and newlines
- **THEN** the system behaves as with empty input
