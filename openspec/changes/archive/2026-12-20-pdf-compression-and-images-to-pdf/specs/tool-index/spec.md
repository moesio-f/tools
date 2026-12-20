## MODIFIED Requirements

### Requirement: Tool menu as the home page
The home page SHALL present one card per tool, in a fixed order defined in code. Each card SHALL show the tool's name, a one-line description in Brazilian Portuguese, and a small icon, and SHALL be a single link that navigates to that tool's page. The system SHALL ship with cards for the Base64 codec, the QR generator, the PDF editor, the PDF compressor and the images-to-PDF converter.

#### Scenario: Opening the app
- **WHEN** the user opens the site with no hash or an empty hash
- **THEN** the home page shows one card for each shipped tool, each linking to that tool's page

#### Scenario: Entering a tool from the menu
- **WHEN** the user activates a tool's card
- **THEN** the browser navigates to that tool's page without a full page reload

### Requirement: Hash routing with the menu as default
The system SHALL route `#/base64` to the Base64 codec page, `#/qr` to the QR generator page, `#/pdf` to the PDF editor page, `#/pdf-compress` to the PDF compressor page and `#/images-to-pdf` to the images-to-PDF page, using the URL hash so every page is reachable by a direct link with no server. An empty or unknown hash SHALL land on the home menu. Navigation between pages SHALL NOT trigger a full page reload.

#### Scenario: Unknown route
- **WHEN** the user opens a URL with a hash that matches no tool
- **THEN** the home menu is shown

#### Scenario: Direct deep link
- **WHEN** the user opens `#/qr` in a new tab
- **THEN** the QR generator page loads, with no server round trip beyond fetching the static assets

#### Scenario: Direct PDF editor link
- **WHEN** the user opens `#/pdf` in a new tab
- **THEN** the PDF editor page loads without a full page reload from the home menu and the header marks the PDF link as current

#### Scenario: Direct PDF compressor link
- **WHEN** the user opens `#/pdf-compress` in a new tab
- **THEN** the PDF compressor page loads without a full page reload and the header marks its link as current

#### Scenario: Direct images-to-PDF link
- **WHEN** the user opens `#/images-to-pdf` in a new tab
- **THEN** the images-to-PDF page loads without a full page reload and the header marks its link as current
