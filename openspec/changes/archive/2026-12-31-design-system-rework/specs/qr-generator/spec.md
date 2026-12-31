## MODIFIED Requirements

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

## ADDED Requirements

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
