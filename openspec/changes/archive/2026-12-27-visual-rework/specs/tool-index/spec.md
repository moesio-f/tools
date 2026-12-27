## MODIFIED Requirements

### Requirement: Tool menu as the home page
The home page SHALL present one card per tool in a fixed order defined in code, arranged in two labeled group sections: "Documentos" (PDF editor, PDF compressor, images-to-PDF converter) followed by "Texto" (QR generator, Base64 codec). Each group SHALL have a visible heading in Brazilian Portuguese. Each card SHALL show the tool's name, a one-line description in Brazilian Portuguese, and an icon in a tinted icon plate, and SHALL be a single link that navigates to that tool's page. The home page SHALL open with a short heading and a single trust line stating that everything runs in the browser. Cards MAY use a featured layout for the first tool of a group.

#### Scenario: Opening the app
- **WHEN** the user opens the site with no hash or an empty hash
- **THEN** the home page shows the Documentos and Texto group sections with one card for each shipped tool, each linking to that tool's page

#### Scenario: Entering a tool from the menu
- **WHEN** the user activates a tool's card
- **THEN** the browser navigates to that tool's page without a full page reload

#### Scenario: Home opens as a quiet hub
- **WHEN** the user opens the home page
- **THEN** the page shows a short heading, one trust line about local execution, and the tools grouped under Documentos and Texto headings with no extra promotional copy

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
- **THEN** the PDF editor page loads without a full page reload from the home menu and the navigation marks the PDF editor link (or the Documentos item on mobile) as current

#### Scenario: Direct PDF compressor link
- **WHEN** the user opens `#/pdf-compress` in a new tab
- **THEN** the PDF compressor page loads without a full page reload and the navigation marks the PDF compressor link (or the Documentos item on mobile) as current

#### Scenario: Direct images-to-PDF link
- **WHEN** the user opens `#/images-to-pdf` in a new tab
- **THEN** the images-to-PDF page loads without a full page reload and the navigation marks the Imagens para PDF link (or the Documentos item on mobile) as current

## REMOVED Requirements

### Requirement: Header navigation mirrors the menu
**Reason**: The disclosure-menu model hides the current page and every tool behind an extra activation, and cannot express the Documentos/Texto grouping. It is replaced by the grouped navigation requirement below.
**Migration**: Remove the Menu disclosure control, its open/close behavior, and the "SHALL NOT display inline tool links" constraint; render grouped navigation (sidebar/rail on larger viewports, 4-item bottom nav on phones) from the same tool list. Routes, tool names, and current-page marking are preserved.

## ADDED Requirements

### Requirement: Grouped navigation mirrors the menu
Navigation SHALL present the brand as the link to the home page and links to every tool, grouped under the headings "Documentos" and "Texto" on wide viewports, generated from the same list as the home page and using the same tool names. The link matching the current page SHALL be visually marked as current, including the home link when the user is on the home page. On phone-sized viewports the navigation SHALL be a bottom bar with four destinations — Início, Documentos, QR code and Base64 — where Documentos links to the Documentos group's first tool and is marked current on any Documentos page. There SHALL NOT be a disclosure ("Menu") control.

#### Scenario: Navigation follows the current page
- **WHEN** the user is on a tool's page on a wide viewport
- **THEN** the navigation shows that tool's link as current under its group heading and provides a link back to the home page

#### Scenario: Home is marked current
- **WHEN** the user opens the home page
- **THEN** the Início navigation item is marked current and the brand remains a link to the home page

#### Scenario: Desktop grouped sidebar
- **WHEN** the user opens the site on a wide viewport
- **THEN** a sidebar lists Início and one link per tool under the Documentos and Texto group headings, with no disclosure control

#### Scenario: Mobile bottom navigation
- **WHEN** the user opens the site on a phone-sized viewport
- **THEN** the bottom navigation shows exactly Início, Documentos, QR code and Base64, and on a Comprimir PDF page the Documentos item is marked current

### Requirement: Documentos group switcher
Each Documentos page SHALL show a switcher listing the three Documentos tools in fixed order, with the current tool visually marked, linking to the sibling pages with the same tool names as the navigation.

#### Scenario: Switching within Documentos
- **WHEN** the user is on the Comprimir PDF page
- **THEN** the switcher shows Editor de PDF, Comprimir PDF (current) and Imagens para PDF, and activating another item navigates to that tool without a full page reload
