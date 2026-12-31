## MODIFIED Requirements

### Requirement: Consistent button and selection controls
Shared button styles SHALL give action buttons consistent sizing across all tool pages, with a minimum height of 40px for regular pointer use and at least 44px on small or coarse-pointer viewports. The 44px minimum SHALL also apply to icon-only controls, segmented-control items, group-switcher items, chip-style example buttons, and toast close controls on small or coarse-pointer viewports. Primary emphasis SHALL use the shared accent color and SHALL be reserved for the main action of the current view. Single-choice controls such as the Base64 encode/decode direction SHALL use a segmented-control presentation distinct from primary button styling.

#### Scenario: Segmented direction control
- **WHEN** the user opens the Base64 tool
- **THEN** Codificar/Decodificar appears as a segmented control and Copiar is the only primary-emphasized action, shown in the accent color

#### Scenario: Consistent button sizing
- **WHEN** the user compares action buttons across Base64, QR code, PDF, Comprimir PDF and Imagens para PDF
- **THEN** matching button roles share the same minimum height, and touch viewports use at least 44px targets

#### Scenario: Touch targets on coarse pointers
- **WHEN** the user views any tool page on a phone-sized or coarse-pointer viewport
- **THEN** action buttons, icon-only controls, segmented-control items, group-switcher items, Cron example buttons, and toast close controls are at least 44px tall

### Requirement: Feedback and errors
Validation errors SHALL appear inline next to the affected field or action using one shared error presentation in Brazilian Portuguese. Transient confirmations such as copying Base64 output, downloading a file, or completing an export SHALL appear as a toast in Brazilian Portuguese, announced to assistive technology, and clear automatically after a short delay. An error SHALL NOT be communicated by toast alone when the user must correct a field to proceed. Success toasts SHALL use a solid light card with a border and shadow, a tonal success icon plate, dark title text, and a visible close control, instead of the raw colored component default. On viewports where the bottom navigation or a bottom action bar is visible, toasts SHALL render fully visible without overlapping the navigation, the action bar, or any button inside it.

#### Scenario: Copy confirmation is a toast
- **WHEN** the user copies valid Base64 output
- **THEN** a Portuguese confirmation toast appears and clears it automatically after a short delay, with no inline confirmation text left at the control

#### Scenario: Shared error presentation
- **WHEN** a tool rejects input or an operation fails
- **THEN** the error appears inline near the field or action with the shared error style and is announced to assistive technology

#### Scenario: Download completion is a toast
- **WHEN** a PDF export or QR download finishes and the result is offered for download
- **THEN** a Portuguese success toast announces the result without covering the download action

#### Scenario: Success toast presentation
- **WHEN** a success toast is shown after copying or downloading
- **THEN** it is an opaque white card with border and shadow, a mint tonal success icon, dark readable text, and a close control that remains reachable by keyboard

#### Scenario: Toast clears bottom chrome
- **WHEN** a success toast appears on a phone or tablet viewport while the bottom navigation or a bottom action bar is visible
- **THEN** the toast does not overlap the navigation, the action bar, or any button inside it

### Requirement: Contextual action placement
Actions SHALL sit next to the content they act on: the Base64 copy action next to the output field, the QR code download action adjacent to the preview, and generation/download actions in the result area of the PDF tools. On wide viewports the main Documentos action (exportar, comprimir, gerar) SHALL sit in a sticky inspector beside the item grid; on phone-sized viewports it SHALL sit in a bottom action bar that remains visible above the bottom navigation and does not cover page content. Mobile bottom action bars SHALL fit within the viewport width and SHALL NOT be clipped horizontally. On the QR code page, the Baixar PNG action SHALL be fully visible above the bottom navigation when a preview exists, and no bottom action space SHALL be reserved when no preview exists. There SHALL be a single instance of each primary action in the tab order.

#### Scenario: QR download near preview
- **WHEN** the QR preview is visible
- **THEN** the Baixar PNG action is adjacent to the preview card

#### Scenario: QR download fits on phone
- **WHEN** the QR preview is visible on a 412px-wide viewport
- **THEN** the Baixar PNG action is fully inside the viewport above the bottom navigation and does not cover page content

#### Scenario: QR empty state has no action bar
- **WHEN** the QR text field is empty on a phone-sized viewport
- **THEN** no fixed download action is shown and the page does not reserve bottom-bar padding for it

#### Scenario: Base64 copy near output
- **WHEN** Base64 output is present
- **THEN** the copy action is placed with the output field rather than separated at the bottom of the page

#### Scenario: Documentos primary action stays reachable
- **WHEN** the user scrolls a long PDF page grid on a phone-sized viewport
- **THEN** the Exportar PDF action remains visible in the bottom action bar above the bottom navigation, and page content is not hidden behind either bar

## ADDED Requirements

### Requirement: Mobile form fields
Editable text fields (inputs, textareas, and selects) SHALL use a computed font size of at least 16px on small or coarse-pointer viewports so focusing them does not zoom the page, except the Cron expression input which keeps its larger responsive size. In the HTTP requester, each header key/value pair SHALL stack vertically into full-width fields on phone-sized viewports.

#### Scenario: Fields do not zoom on phones
- **WHEN** the user opens the home search, Base64, QR code, or HTTP requester on a phone-sized or coarse-pointer viewport
- **THEN** editable text fields compute to at least 16px text

#### Scenario: HTTP header rows stack on phones
- **WHEN** the user opens the HTTP requester on a phone-sized viewport with a header row
- **THEN** its key and value fields render stacked at full width instead of side by side

#### Scenario: Cron input keeps its responsive size
- **WHEN** the user opens Cron on a phone-sized viewport
- **THEN** the expression input keeps its 20px-to-28px responsive size rather than being reduced to 16px
