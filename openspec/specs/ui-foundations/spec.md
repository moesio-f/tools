# ui-foundations Specification

## Purpose

Shared visual foundations and interaction conventions that keep the app shell and every tool page consistent, calm, and easy to scan.

## Requirements

### Requirement: Self-hosted typography
The app SHALL render all interface text in the self-hosted Archivo variable typeface bundled with the app, without requesting fonts from external origins. Code-entry fields in the Base64 tool MAY keep a system monospace stack.

#### Scenario: No external font requests
- **WHEN** the user opens any page and the browser records network requests
- **THEN** the Archivo font is served from the app's own assets and no font request goes to an external origin

#### Scenario: Font works offline
- **WHEN** the user loads the app, disables the network, and navigates between pages
- **THEN** all interface text continues to render in the bundled font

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
### Requirement: Visible interaction states
Every interactive control SHALL present a visible hover state that differs from its resting state and a checked, selected, or pressed state that differs from its unchecked or idle state, using the shared surface, border, and accent tokens with color transitions. Native select controls SHALL be styled to match text inputs (same minimum height, border, radius, and focus ring) with a custom chevron instead of default browser chrome. Toggle controls SHALL change color when checked and keep the thumb contained within the track. Icon-only actions SHALL keep visible hover feedback on viewports where their text labels are hidden.

#### Scenario: Select matches text-input styling
- **WHEN** the user opens the HTTP requester on a wide viewport
- **THEN** the Método select has the same height, border, radius, and focus ring as the URL input and shows a custom chevron instead of the native browser arrow

#### Scenario: Toggle changes color when checked
- **WHEN** the user enables the companion proxy toggle in the HTTP requester
- **THEN** the switch track changes to the warning accent color, the thumb moves to the checked position, and the thumb stays fully inside the track bounds

#### Scenario: Selected options stand out
- **WHEN** the user views the selected item in the Documentos group switcher or in the Base64 Codificar/Decodificar segmented control
- **THEN** the selected item renders as a raised white pill with bold dark text and a subtle ring or shadow against the muted track, clearly distinct from unselected items

#### Scenario: Hover feedback everywhere
- **WHEN** the user hovers any navigation item, tool card, pill, list row, or icon button
- **THEN** its background or text color visibly changes with a short transition

### Requirement: Consistent page alignment
Each tool page SHALL apply one declared alignment mode to the whole page: centered composition for single-focal-input lookup tools (Cron), or left alignment within the shared content width for form and workspace tools (Home, Base64, QR code, HTTP requester, Documentos trio). Within a centered page, structured content such as definition lists SHALL keep readable left-aligned text inside the centered block. The Cron expression input SHALL keep its large signature sizing, scaling responsively from about 20px on narrow viewports to 28px on desktop, and shared input defaults SHALL NOT override arbitrary text-size utilities on it.

#### Scenario: Cron is a centered composition
- **WHEN** the user opens the Cron page
- **THEN** the expression input, description, and results form one centered composition

#### Scenario: Cron input keeps its signature size
- **WHEN** the user compares the Cron expression input at phone and desktop widths
- **THEN** its font size follows the large responsive scale (20px to 28px) instead of the small default input text size

#### Scenario: Form pages are left-aligned
- **WHEN** the user opens the HTTP requester or Base64
- **THEN** the page content is left-aligned within the shared content width with no centered blocks mixed in

### Requirement: Clear or reset current work
Stateful tools (PDF editor, PDF compressor, Images to PDF, Base64, HTTP requester, and Cron) SHALL expose a clearly labelled Brazilian Portuguese clear or reset control near the page header or the tool's primary controls when there is work to clear or reset. Activating it SHALL return that tool to its initial empty or default state without navigating away or reloading. The control SHALL be disabled while an operation is running and hidden when the tool is already in its initial state (except Cron's always-visible default reset). Clear and reset controls SHALL use the shared secondary button styling rather than primary emphasis.

#### Scenario: Clear control placement and styling
- **WHEN** the user loads a PDF or enters a query in a stateful tool
- **THEN** a Limpar or Restaurar padrão button with secondary styling appears near the page header or primary controls

#### Scenario: Clear disabled during work
- **WHEN** a tool is loading, exporting, generating, compressing, or sending a request
- **THEN** its clear or reset control is disabled

#### Scenario: Empty state hides clear
- **WHEN** a stateful tool with no work is opened
- **THEN** its Limpar control is not shown until the user adds content or an error appears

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
### Requirement: Lean tool page copy and empty states
Each tool intro SHALL state only what the tool does and SHALL NOT repeat the local-execution promise already carried by the home page and footer. File-drop tools SHALL use the dropzone as their empty state without a second empty-state card repeating the instruction. The Images-to-PDF tool SHALL keep an empty-state invitation when its image list is empty.

#### Scenario: No duplicate empty card on PDF tools
- **WHEN** the user opens the PDF editor or Comprimir PDF with no file loaded
- **THEN** the dropzone is shown as the empty state and no second empty-state card repeats the instruction

#### Scenario: Images-to-PDF empty invitation
- **WHEN** the user opens Images-to-PDF or removes all images
- **THEN** the empty-state invitation remains visible and PDF generation is disabled

#### Scenario: Intros stay focused
- **WHEN** the user opens any tool page
- **THEN** its intro has one short purpose line and does not repeat the local-only/no-upload promise

### Requirement: Consistent document editing actions
The PDF editor and Images-to-PDF SHALL use the same Brazilian Portuguese vocabulary and iconography for reordering and removing items. The move actions' accessible names SHALL read "Mover para antes" and "Mover para depois" and the removal action's SHALL read "Remover", with the removal action in shared destructive/error styling. On larger viewports these labels SHALL be visible text; on small or touch viewports the actions MAY be icon-only with at least 44px targets, keeping the full wording as the accessible name and tooltip. Touch users SHALL be able to reorder and remove without relying on hover.

#### Scenario: Same wording for reorder and removal
- **WHEN** the user compares page actions in the PDF editor and image actions in Images-to-PDF
- **THEN** both expose move-before/move-after accessible wording with directional icons and a Remover action in error styling

#### Scenario: Icon-only actions on small viewports
- **WHEN** the user uses a phone-sized or coarse-pointer viewport
- **THEN** item actions render as icon buttons of at least 44px whose accessible names still read "Mover para antes", "Mover para depois" and "Remover"

### Requirement: Shared confirmation dialog
The flatten-pages confirmation used by the PDF editor and Comprimir PDF SHALL be provided by one shared modal component with a labelled heading, dialog semantics, Escape/Cancelar dismissal that does not compress, and Continuar confirmation that proceeds with compression. The dialog SHALL render its content on an opaque light surface over a dimmed backdrop, with readable title and message text, a warning icon plate, and a clearly secondary Cancelar button.

#### Scenario: Escape cancels flatten confirmation
- **WHEN** the flatten confirmation dialog is open and the user presses Escape or activates Cancelar
- **THEN** the dialog closes and no compression starts

#### Scenario: Continuar proceeds
- **WHEN** the flatten confirmation dialog is open and the user activates Continuar
- **THEN** the dialog closes and compression proceeds with the selected preset

#### Scenario: Dialog is opaque and legible
- **WHEN** the flatten confirmation dialog is open
- **THEN** its content panel has a solid light background over the dimmed backdrop, the message is readable, the warning icon sits on a tonal warning plate, and Cancelar is visibly secondary to Continuar

### Requirement: Layered surfaces and scales
The interface SHALL use a shared scale of surface elevation, corner radii, spacing, and type sizes across all pages. Raised elements (cards, panels, menus, sticky bars, dialogs) SHALL be visually distinct from flat content through elevation, and the same theme tokens SHALL produce a coherent light appearance. Motion SHALL be disabled or reduced under `prefers-reduced-motion`. Paired side-by-side panels with headers, such as the Base64 Entrada and Saída boxes, SHALL align: matching header height and matching body area height on wide viewports even when one header contains an action button.

#### Scenario: Raised versus flat surfaces
- **WHEN** the user compares a tool card or panel with the page background on any tool page
- **THEN** the card is visually elevated above the background in the light appearance

#### Scenario: Reduced motion
- **WHEN** the operating system requests reduced motion
- **THEN** hover lifts, transitions and page-enter animations do not run

#### Scenario: Base64 panels match
- **WHEN** the user opens Base64 on a wide viewport
- **THEN** the Entrada and Saída panels have equal header heights and equal textarea heights, regardless of the Copiar button in the Saída header

### Requirement: Per-tool tint accents
Each tool SHALL have one accent tint used for its icon plate in navigation and on the home page. Meaning SHALL never be carried by tint alone: every tinted icon SHALL be accompanied by the tool's name.

#### Scenario: Tint is never the only signal
- **WHEN** the user views the home page or navigation in light or dark appearance
- **THEN** each tool is identifiable by its icon and name, with the tint as decoration only

### Requirement: Shared Documentos kit and step flow
The three Documentos tools SHALL share one visual kit: a dropzone stage for adding files, a document plate for a loaded file, item cards with the same header/meta/action anatomy, preset option cards, and a result panel. Each Documentos page SHALL show a three-step indicator naming its existing stages (adding, organizing/configuring, exporting/generating/downloading), with the current stage derived from the page's existing loaded/selected/result state.

#### Scenario: Same preset presentation in Editor and Compressor
- **WHEN** the user compares compression presets in the PDF editor's export area and in Comprimir PDF
- **THEN** both present the same three presets as option cards with the same labels, hints and selected presentation

#### Scenario: Step indicator follows existing state
- **WHEN** the user loads a file in Comprimir PDF and then produces a result
- **THEN** the step indicator advances from the adding stage to the configuring stage and then to the download stage without any new user action being required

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
