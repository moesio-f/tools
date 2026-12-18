# qr-generator Delta: add-base64-qr-tools

## Purpose

QR code generator for arbitrary text with a fixed center icon pool and PNG download. Everything runs locally.

## ADDED Requirements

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
The system SHALL provide a download action that saves the current QR, including the center icon, as a PNG image file at a fixed, generous size suitable for sharing. The filename SHALL be derived from the change, not from the encoded text.

#### Scenario: Download
- **WHEN** a QR is rendered and the user activates download
- **THEN** a PNG file is saved with the exact QR shown in the preview

#### Scenario: Download with icon
- **WHEN** the user downloads while an icon is active
- **THEN** the saved PNG includes the icon patch

### Requirement: Capacity and input errors
The system SHALL report an inline error in Brazilian Portuguese when the input exceeds what a QR code can encode, and SHALL keep the app usable (no crash) so the user can shorten the text. An input of only whitespace SHALL be treated as empty.

#### Scenario: Text too long
- **WHEN** the user pastes more text than a QR code can encode
- **THEN** an inline Portuguese error explains it and no preview is rendered

#### Scenario: Whitespace-only input
- **WHEN** the field contains only spaces and newlines
- **THEN** the system behaves as with empty input