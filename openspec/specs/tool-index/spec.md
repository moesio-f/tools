# tool-index Specification

## Purpose

App shell: home menu grouped under Documentos and Texto, grouped navigation generated from the same list, hash routing, and light/dark theme.

## Requirements
### Requirement: Tool menu as the home page
The home page SHALL present one card per tool in a fixed order defined in code, arranged in labeled group sections: "Documentos" (PDF editor, PDF compressor, images-to-PDF converter), followed by "Texto" (QR generator, Base64 codec), followed by "Rede" (HTTP requester), followed by "Desenvolvimento" (Cron scheduler). Each group SHALL have a visible heading in Brazilian Portuguese. Each card SHALL show the tool's name, a one-line description in Brazilian Portuguese, and an icon in a tinted icon plate, and SHALL be a single link that navigates to that tool's page. The home page SHALL open with a short heading and a single trust line stating that everything runs in the browser. Cards MAY use a featured layout for the first tool of a group. When the user has favorites or recents, those sections SHALL appear before the group sections without duplicating the fixed group order below them.

#### Scenario: Opening the app
- **WHEN** the user opens the site with no hash or an empty hash
- **THEN** the home page shows the Documentos, Texto, Rede, and Desenvolvimento group sections with one card for each shipped tool, each linking to that tool's page

#### Scenario: Entering a tool from the menu
- **WHEN** the user activates a tool's card
- **THEN** the browser navigates to that tool's page without a full page reload

#### Scenario: Home opens as a quiet hub
- **WHEN** the user opens the home page
- **THEN** the page shows a short heading, one trust line about local execution, and the tools grouped under Documentos, Texto, Rede, and Desenvolvimento headings with no extra promotional copy

### Requirement: Home search filter
The home page SHALL provide a search field in Brazilian Portuguese that filters tool cards as the user types, without a page reload. Matching SHALL ignore case and SHALL consider the tool name, description, and group label. While the query is non-empty, the home page SHALL hide the favorites, recents, and group sections and SHALL show one flat "Resultados" grid preceded by a live result count in Portuguese ("1 ferramenta" / "N ferramentas"). A visible clear affordance SHALL empty the field, and pressing Escape while the field has text SHALL also clear it. When no tool matches, the home page SHALL show a Portuguese empty message instead of any card section. Emptying the field by any means SHALL restore favorites, recents, and the full grouped menu in the fixed order.

#### Scenario: Filtering by name
- **WHEN** the user types "qr" in the home search field
- **THEN** only the QR code tool card remains visible in a flat Resultados grid with the count "1 ferramenta"

#### Scenario: Matching by group name
- **WHEN** the user types "documentos" in the home search field
- **THEN** the three Documentos tools appear in the flat results with the count "3 ferramentas"

#### Scenario: Searching hides the grouped menu
- **WHEN** the search field contains text
- **THEN** the Favoritos, Usados recentemente, and group sections are hidden and only the flat Resultados grid shows

#### Scenario: No match
- **WHEN** the user types a term that matches no tool name, description, or group
- **THEN** the home page shows a Portuguese message stating that no tool was found and shows no tool cards

#### Scenario: Escape clears the search
- **WHEN** the search field contains text and the user presses Escape
- **THEN** the field empties and the favorites, recents, and grouped menu are restored in the fixed order

#### Scenario: Clearing restores the menu
- **WHEN** the user empties the search field with the clear affordance
- **THEN** every section and tool card is shown again in the fixed order

### Requirement: Favorites and recents
The home page SHALL let the user mark a tool as favorite from its card, with a control whose accessible name states the favorite action in Brazilian Portuguese. Activating the favorite control SHALL NOT navigate away from the home page. The favorite control SHALL occupy reserved space on the card so it does not overlap the card's title, description, or any other control on any viewport. Favorited tools SHALL appear in a "Favoritos" section before the group sections and SHALL persist on the device across visits, with no account and no network request. The Favoritos section SHALL render each tool as a compact, self-contained chip link showing a small tinted icon and the tool's full name, wrapped in a row; chips SHALL NOT contain an unfavorite control, and unfavoriting SHALL remain available on the tool's full card. On wide viewports the section heading SHALL share a line with the chips; on phone-sized viewports the heading SHALL sit above the chips. Each chip SHALL be at least 44 pixels tall on phone-sized viewports or coarse pointers. Visiting a tool page SHALL record that tool as recently used, most recent first without duplicates, and the home page SHALL show a "Usados recentemente" section when non-favorite recents exist, rendered with the same compact chip links as Favoritos. Tools that appear in Favoritos SHALL be omitted from the Usados recentemente section, while the underlying recents history SHALL still record every visit; unfavoriting a recently used tool SHALL make it appear in Usados recentemente without a new visit. When the Usados recentemente section is shown, the home page SHALL offer a clear-recents control with a Brazilian Portuguese accessible name stating it clears recently used tools, laid out at the end of the heading row; activating it SHALL empty the recents and hide the section, leaving favorites untouched. The Usados recentemente section SHALL hide when it has no non-favorite recents to show. Stored identifiers that match no shipped tool SHALL be ignored. Corrupt or unavailable stored state SHALL fall back to no favorites and no recents.

#### Scenario: Favoriting a tool
- **WHEN** the user activates the favorite control on the Base64 card
- **THEN** the user stays on the home page and Base64 also appears in the Favoritos section

#### Scenario: Favorite persists
- **WHEN** the user favorites Cron, reloads the site, and opens the home page
- **THEN** Cron appears in the Favoritos section without the user signing in or any network request carrying the choice

#### Scenario: Favorite control clears card content
- **WHEN** the user views a tool card on a phone-sized viewport or the featured card on a wide viewport
- **THEN** the favorite control sits in reserved space and does not cover the card title, description, or any other control

#### Scenario: Compact favorite shortcuts
- **WHEN** the user has favorites and opens the home page on a wide viewport
- **THEN** the Favoritos section shows a wrapping row of chip links, each with a tinted icon and the tool's full name, and the heading shares the row with the chips

#### Scenario: Compact chips on phones
- **WHEN** the user opens the home page on a phone-sized viewport with favorites
- **THEN** the Favoritos heading sits above the chips and each chip is at least 44 pixels tall

#### Scenario: Chips navigate without unfavoriting
- **WHEN** the user activates a chip in the Favoritos or Usados recentemente section
- **THEN** the browser navigates to that tool's page and the chip itself offers no unfavorite control

#### Scenario: Recents follow visits
- **WHEN** the user visits Base64 and then QR code and returns home with neither favorited
- **THEN** the Usados recentemente section lists QR code before Base64

#### Scenario: Favorites are omitted from recents
- **WHEN** the user favorites Base64, visits Base64 and then QR code, and returns home
- **THEN** Favoritos shows Base64 and Usados recentemente shows only QR code

#### Scenario: Unfavoriting reveals a recent tool
- **WHEN** Base64 is favorited and recently visited, and the user unfavorites Base64 from its full card
- **THEN** Base64 appears in Usados recentemente without another visit

#### Scenario: Recents hide when only favorites remain
- **WHEN** every recently used tool is also a favorite
- **THEN** the Usados recentemente section is not shown and no clear-recents control is visible

#### Scenario: Unknown stored tool is ignored
- **WHEN** stored favorite state contains an identifier for a tool that no longer exists
- **THEN** the home page renders the remaining valid favorites and shows no broken card

#### Scenario: Clearing recents
- **WHEN** non-favorite recents exist and the user activates the clear-recents control on the home page
- **THEN** the Usados recentemente section disappears while Favoritos and the grouped menu remain unchanged

### Requirement: Grouped navigation mirrors the menu
Navigation SHALL present the brand as the link to the home page and links to every tool, grouped under the headings "Documentos", "Texto", "Rede", and "Desenvolvimento" on wide viewports, generated from the same list as the home page and using the same tool names. The link matching the current page SHALL be visually marked as current, including the home link when the user is on the home page. On phone-sized viewports the navigation SHALL be a bottom bar with at most five destinations generated from the groups in fixed order: Início followed by one tab per visible group. Each group tab SHALL show a short Brazilian Portuguese label that fits on a phone, SHALL expose the full group name as its accessible name, SHALL link to the group's first tool, and SHALL be marked current on any page belonging to that group. When more than four groups exist, the bottom bar SHALL show Início, the first three groups, and a final "Mais" control; activating "Mais" SHALL open a sheet listing the remaining groups and links to their tools, and "Mais" SHALL be marked current when the current page belongs to a hidden group. The bottom bar SHALL NOT require horizontal scrolling. Apart from the "Mais" overflow control, there SHALL NOT be a disclosure ("Menu") control.

#### Scenario: Navigation follows the current page
- **WHEN** the user is on a tool's page on a wide viewport
- **THEN** the navigation shows that tool's link as current under its group heading and provides a link back to the home page

#### Scenario: Home is marked current
- **WHEN** the user opens the home page
- **THEN** the Início navigation item is marked current and the brand remains a link to the home page

#### Scenario: Desktop grouped sidebar
- **WHEN** the user opens the site on a wide viewport
- **THEN** a sidebar lists Início and one link per tool under the Documentos, Texto, Rede, and Desenvolvimento group headings, with no disclosure control

#### Scenario: Mobile bottom navigation
- **WHEN** the user opens the site on a phone-sized viewport with the four shipped groups
- **THEN** the bottom navigation shows exactly Início, Documentos, Texto, Rede, and Desenvolvimento, and on a Comprimir PDF page the Documentos item is marked current

#### Scenario: Mobile group tab marks sibling tools current
- **WHEN** the user opens the Base64 page on a phone-sized viewport
- **THEN** the Texto item is marked current even though its default destination is QR code

#### Scenario: Extra groups move into Mais
- **WHEN** the site defines more than four groups and the user opens a phone-sized viewport
- **THEN** the bottom bar shows Início, the first three groups, and Mais, and the Mais sheet lists the remaining groups and links to their tools

#### Scenario: Mais marks a hidden group's tool current
- **WHEN** the user opens a tool page belonging to a group hidden behind Mais on a phone-sized viewport
- **THEN** the Mais control is marked current and the sheet shows that group and its tools
### Requirement: Documentos group switcher
Each Documentos page SHALL show a switcher listing the three Documentos tools in fixed order, with the current tool visually marked, linking to the sibling pages with the same tool names as the navigation.

#### Scenario: Switching within Documentos
- **WHEN** the user is on the Comprimir PDF page
- **THEN** the switcher shows Editor de PDF, Comprimir PDF (current) and Imagens para PDF, and activating another item navigates to that tool without a full page reload
### Requirement: Trust footer
The system SHALL show a footer on every page with a plain-language Brazilian Portuguese statement that tools run in the browser and that the user's files and texts do not leave the device, plus a link to the GitHub repository at `https://github.com/moesio-f/tools`. The footer SHALL NOT mention the MIT license. The HTTP requester page SHALL NOT rely on the footer claim alone: it SHALL carry its own on-page notice that its request goes directly to the entered URL.

#### Scenario: Footer on every page
- **WHEN** the user opens the home page or any tool page
- **THEN** the footer shows the local-execution statement and a GitHub repository link

#### Scenario: No license mention in the UI
- **WHEN** the footer is rendered
- **THEN** it does not contain the text "MIT"

#### Scenario: Requester page carries its own notice
- **WHEN** the user opens the HTTP requester page
- **THEN** the page itself states, in Brazilian Portuguese, that the request goes directly from the browser to the entered URL
### Requirement: Hash routing with the menu as default
The system SHALL route `#/base64` to the Base64 codec page, `#/qr` to the QR generator page, `#/pdf` to the PDF editor page, `#/pdf-compress` to the PDF compressor page, `#/images-to-pdf` to the images-to-PDF page, `#/http` to the HTTP requester page, and `#/cron` to the Cron scheduler page, using the URL hash so every page is reachable by a direct link with no server. An empty or unknown hash SHALL land on the home menu. Navigation between pages SHALL NOT trigger a full page reload.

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
- **THEN** the images-to-PDF page loads without a full page reload and the navigation marks the images-to-PDF link (or the Documentos item on mobile) as current

#### Scenario: Direct HTTP requester link
- **WHEN** the user opens `#/http` in a new tab
- **THEN** the HTTP requester page loads without a full page reload from the home menu and the navigation marks the HTTP requester link as current on a wide viewport

#### Scenario: Direct Cron scheduler link
- **WHEN** the user opens `#/cron` in a new tab
- **THEN** the Cron scheduler page loads without a full page reload from the home menu and the navigation marks the Cron link as current on a wide viewport
### Requirement: Light theme only
The app SHALL render in the light appearance on every page. It SHALL NOT offer a theme toggle control, and SHALL ignore both the operating system's color-scheme preference and any stored theme choice.

#### Scenario: OS dark preference is ignored
- **WHEN** the operating system is set to dark and the user opens any page
- **THEN** the app renders in the light appearance

#### Scenario: Stored dark choice is ignored
- **WHEN** stored state contains a dark theme choice from an earlier version of the site
- **THEN** the app renders in the light appearance and shows no theme toggle in the sidebar or top bar
### Requirement: Local execution
The app SHALL be a static site with no backend of its own. It SHALL NOT send tool inputs or any user data to any server of its own, and SHALL NOT use cookies, accounts or analytics. All UI text and tool logic SHALL run in the browser. The single exception is the HTTP requester: on explicit user action it SHALL send exactly the request the user composed, by default directly from the browser to the user-entered URL, and SHALL NOT retain it after reload. Its opt-in proxy mode MAY route that request through the user-visible proxy endpoint instead, under an on-page warning, and SHALL remain off by default.

#### Scenario: No data leaves the device
- **WHEN** the user pastes text into any tool other than the HTTP requester
- **THEN** no network request carries that text; the tool works offline once the assets are loaded

#### Scenario: Requester sends only the composed request, only to the entered URL
- **WHEN** the user sends a request in the HTTP requester with proxy mode off
- **THEN** the request goes directly to the entered URL's host and nowhere else, and reloading the page clears the composed request and the response

#### Scenario: Proxy mode is the documented exception
- **WHEN** the user enables proxy mode in the HTTP requester
- **THEN** the request goes to the user-visible proxy endpoint instead, under the on-page warning

### Requirement: Texto group switcher
Each Texto page SHALL show a switcher listing QR code and Base64 in fixed order, with the current tool visually marked, linking to the sibling page with the same tool names as the navigation.

#### Scenario: Switching within Texto
- **WHEN** the user is on the QR code page
- **THEN** the switcher shows QR code (current) and Base64, and activating Base64 navigates to that tool without a full page reload
