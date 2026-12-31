## MODIFIED Requirements

### Requirement: Consistent button and selection controls
Shared button styles SHALL give action buttons consistent sizing across all tool pages, with a minimum height of 40px for regular pointer use and at least 44px on small or touch viewports. Primary emphasis SHALL use the shared accent color and SHALL be reserved for the main action of the current view. Single-choice controls such as the Base64 encode/decode direction SHALL use a segmented-control presentation distinct from primary button styling.

#### Scenario: Segmented direction control
- **WHEN** the user opens the Base64 tool
- **THEN** Codificar/Decodificar appears as a segmented control and Copiar is the only primary-emphasized action, shown in the accent color

#### Scenario: Consistent button sizing
- **WHEN** the user compares action buttons across Base64, QR code, PDF, Comprimir PDF and Imagens para PDF
- **THEN** matching button roles share the same minimum height, and touch viewports use at least 44px targets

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

## ADDED Requirements

### Requirement: Feedback and errors
Validation errors SHALL appear inline next to the affected field or action using one shared error presentation in Brazilian Portuguese. Transient confirmations such as copying Base64 output, downloading a file, or completing an export SHALL appear as a toast in Brazilian Portuguese, announced to assistive technology, and clear automatically after a short delay. An error SHALL NOT be communicated by toast alone when the user must correct a field to proceed. Success toasts SHALL use a solid light card with a border and shadow, a tonal success icon plate, dark title text, and a visible close control, instead of the raw colored component default.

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

## REMOVED Requirements

### Requirement: Inline feedback and errors
**Reason**: Replaced by "Feedback and errors". Transient success confirmations are no longer required to appear inline at the triggering control; they now appear as toasts, while errors remain inline.
**Migration**: Copy, download, and completion confirmations use the shared toast presentation. Validation and operation errors keep the existing inline presentation and assistive-technology announcement.
