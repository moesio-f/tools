## MODIFIED Requirements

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

## ADDED Requirements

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
The home page SHALL let the user mark a tool as favorite from its card, with a control whose accessible name states the favorite action in Brazilian Portuguese. Activating the favorite control SHALL NOT navigate away from the home page. Favorited tools SHALL appear in a "Favoritos" section before the group sections and SHALL persist on the device across visits, with no account and no network request. Visiting a tool page SHALL record that tool as recently used, most recent first without duplicates, and the home page SHALL show a "Usados recentemente" section when recents exist. When recents exist, the home page SHALL offer a clear-recents control with a Brazilian Portuguese accessible name stating it clears recently used tools; activating it SHALL empty the recents and hide the section, leaving favorites untouched. Stored identifiers that match no shipped tool SHALL be ignored. Corrupt or unavailable stored state SHALL fall back to no favorites and no recents.

#### Scenario: Favoriting a tool
- **WHEN** the user activates the favorite control on the Base64 card
- **THEN** the user stays on the home page and Base64 also appears in the Favoritos section

#### Scenario: Favorite persists
- **WHEN** the user favorites Cron, reloads the site, and opens the home page
- **THEN** Cron appears in the Favoritos section without the user signing in or any network request carrying the choice

#### Scenario: Recents follow visits
- **WHEN** the user visits Base64 and then QR code and returns home
- **THEN** the Usados recentemente section lists QR code before Base64

#### Scenario: Unknown stored tool is ignored
- **WHEN** stored favorite state contains an identifier for a tool that no longer exists
- **THEN** the home page renders the remaining valid favorites and shows no broken card

#### Scenario: Clearing recents
- **WHEN** recents exist and the user activates the clear-recents control on the home page
- **THEN** the Usados recentemente section disappears while Favoritos and the grouped menu remain unchanged

### Requirement: Light theme only
The app SHALL render in the light appearance on every page. It SHALL NOT offer a theme toggle control, and SHALL ignore both the operating system's color-scheme preference and any stored theme choice.

#### Scenario: OS dark preference is ignored
- **WHEN** the operating system is set to dark and the user opens any page
- **THEN** the app renders in the light appearance

#### Scenario: Stored dark choice is ignored
- **WHEN** stored state contains a dark theme choice from an earlier version of the site
- **THEN** the app renders in the light appearance and shows no theme toggle in the sidebar or top bar

## REMOVED Requirements

### Requirement: Light and dark theme
**Reason**: Dark theme support is dropped by decision; the app renders in the light appearance only.
**Migration**: Use the "Light theme only" requirement. The theme toggle, theme store, and pre-paint bootstrap are removed; `color-scheme` is light unconditionally.
