# tool-index Specification

## Purpose

App shell: home menu with one card per tool, header nav generated from the same list, hash routing, and light/dark theme.

## Requirements

### Requirement: Tool menu as the home page
The home page SHALL present one card per tool, in a fixed order defined in code, arranged in a flat responsive grid. Each card SHALL show the tool's name, a one-line description in Brazilian Portuguese, and an icon in an icon plate, and SHALL be a single link that navigates to that tool's page. The home page SHALL open with a short heading and a single trust line stating that everything runs in the browser; it SHALL NOT add decorative labels, category tags, or extra call-to-action text to the cards. The system SHALL ship with cards for the Base64 codec, the QR generator, the PDF editor, the PDF compressor and the images-to-PDF converter.

#### Scenario: Opening the app
- **WHEN** the user opens the site with no hash or an empty hash
- **THEN** the home page shows one card for each shipped tool, each linking to that tool's page

#### Scenario: Entering a tool from the menu
- **WHEN** the user activates a tool's card
- **THEN** the browser navigates to that tool's page without a full page reload

#### Scenario: Home opens as a quiet hub
- **WHEN** the user opens the home page
- **THEN** the page shows a short heading, one trust line about local execution, and the flat tool card grid with no extra CTA or category copy

### Requirement: Header navigation mirrors the menu
The header SHALL expose the brand as the single link to the home page and a disclosure control labeled "Menu" with a chevron. Activating the disclosure SHALL reveal a menu listing the home page and one link per tool, using the same names as the menu cards. The link matching the current page SHALL be visually marked as current, including the home link when the user is on the home page. The menu SHALL close when a link is activated, when Escape is pressed, and when the user clicks outside it. The header SHALL NOT display inline tool links outside the disclosure at any viewport width.

#### Scenario: Navigation follows the current page
- **WHEN** the user is on a tool's page and opens the Menu disclosure
- **THEN** the menu shows that tool's link as the current one and provides a link back to the home page

#### Scenario: Home is marked current
- **WHEN** the user opens the Menu disclosure while on the home page
- **THEN** the menu shows the home link as the current one and the brand remains the single home link

#### Scenario: Menu dismisses
- **WHEN** the menu is open and the user activates a link, presses Escape, or clicks outside the menu
- **THEN** the menu closes

#### Scenario: Mobile disclosure
- **WHEN** the user opens the site on a phone-sized viewport
- **THEN** the header shows the brand, the Menu disclosure, and the theme toggle without a second navigation row, and the disclosure reveals every tool link

### Requirement: Trust footer
The system SHALL show a footer on every page with a plain-language Brazilian Portuguese statement that tools run in the browser and that the user's files and texts do not leave the device, plus a link to the GitHub repository at `https://github.com/moesio-f/tools`. The footer SHALL NOT mention the MIT license.

#### Scenario: Footer on every page
- **WHEN** the user opens the home page or any tool page
- **THEN** the footer shows the local-execution statement and a GitHub repository link

#### Scenario: No license mention in the UI
- **WHEN** the footer is rendered
- **THEN** it does not contain the text "MIT"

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

### Requirement: Light and dark theme
The system SHALL follow the operating system's color scheme by default and SHALL offer a toggle between light and dark theme. The user's manual choice SHALL persist across visits and SHALL apply again on the next load. All UI text SHALL be in Brazilian Portuguese.

#### Scenario: OS preference by default
- **WHEN** the user never chose a theme and the OS is set to dark
- **THEN** the app renders in dark mode with no flash of the wrong theme on load

#### Scenario: Persisted choice
- **WHEN** the user toggles the theme and later returns to the site
- **THEN** the app renders with the stored choice, regardless of the OS preference

### Requirement: Local execution
The app SHALL be a static site with no backend of its own. It SHALL NOT send tool inputs or any user data to any server, and SHALL NOT use cookies, accounts or analytics. All UI text and tool logic SHALL run in the browser.

#### Scenario: No data leaves the device
- **WHEN** the user pastes text into any tool
- **THEN** no network request carries that text; the tool works offline once the assets are loaded
