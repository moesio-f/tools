## MODIFIED Requirements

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
