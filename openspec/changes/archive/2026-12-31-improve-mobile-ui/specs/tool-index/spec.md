## MODIFIED Requirements

### Requirement: Favorites and recents
The home page SHALL let the user mark a tool as favorite from its card, with a control whose accessible name states the favorite action in Brazilian Portuguese. Activating the favorite control SHALL NOT navigate away from the home page. The favorite control SHALL occupy reserved space on the card so it does not overlap the card's title, description, or any other control on any viewport. Favorited tools SHALL appear in a "Favoritos" section before the group sections and SHALL persist on the device across visits, with no account and no network request. Visiting a tool page SHALL record that tool as recently used, most recent first without duplicates, and the home page SHALL show a "Usados recentemente" section when recents exist. When recents exist, the home page SHALL offer a clear-recents control with a Brazilian Portuguese accessible name stating it clears recently used tools; activating it SHALL empty the recents and hide the section, leaving favorites untouched. Stored identifiers that match no shipped tool SHALL be ignored. Corrupt or unavailable stored state SHALL fall back to no favorites and no recents.

#### Scenario: Favoriting a tool
- **WHEN** the user activates the favorite control on the Base64 card
- **THEN** the user stays on the home page and Base64 also appears in the Favoritos section

#### Scenario: Favorite persists
- **WHEN** the user favorites Cron, reloads the site, and opens the home page
- **THEN** Cron appears in the Favoritos section without the user signing in or any network request carrying the choice

#### Scenario: Favorite control clears card content
- **WHEN** the user views a tool card on a phone-sized viewport or the featured card on a wide viewport
- **THEN** the favorite control sits in reserved space and does not cover the card title, description, or any other control

#### Scenario: Recents follow visits
- **WHEN** the user visits Base64 and then QR code and returns home
- **THEN** the Usados recentemente section lists QR code before Base64

#### Scenario: Unknown stored tool is ignored
- **WHEN** stored favorite state contains an identifier for a tool that no longer exists
- **THEN** the home page renders the remaining valid favorites and shows no broken card

#### Scenario: Clearing recents
- **WHEN** recents exist and the user activates the clear-recents control on the home page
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

## ADDED Requirements

### Requirement: Texto group switcher
Each Texto page SHALL show a switcher listing QR code and Base64 in fixed order, with the current tool visually marked, linking to the sibling page with the same tool names as the navigation.

#### Scenario: Switching within Texto
- **WHEN** the user is on the QR code page
- **THEN** the switcher shows QR code (current) and Base64, and activating Base64 navigates to that tool without a full page reload
