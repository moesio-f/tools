## MODIFIED Requirements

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
