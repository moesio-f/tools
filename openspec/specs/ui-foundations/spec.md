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
Shared button styles SHALL give action buttons consistent sizing across all tool pages, with a minimum height of 40px for regular pointer use and at least 44px on small or touch viewports. Primary emphasis SHALL be reserved for the main action of the current view. Single-choice controls such as the Base64 encode/decode direction SHALL use a segmented-control presentation distinct from primary button styling.

#### Scenario: Segmented direction control
- **WHEN** the user opens the Base64 tool
- **THEN** Codificar/Decodificar appears as a segmented control and Copiar is the only primary-emphasized action

#### Scenario: Consistent button sizing
- **WHEN** the user compares action buttons across Base64, QR code, PDF, Comprimir PDF and Imagens para PDF
- **THEN** matching button roles share the same minimum height, and touch viewports use at least 44px targets

### Requirement: Inline feedback and errors
Validation errors SHALL appear inline next to the affected field or action using one shared error presentation in Brazilian Portuguese. Transient confirmations such as copying Base64 output SHALL appear inline at the triggering control and clear automatically after a short delay, instead of using a floating toast.

#### Scenario: Copy confirmation is local
- **WHEN** the user copies valid Base64 output
- **THEN** the copy control shows a Brazilian Portuguese confirmation inline and clears it automatically after a short delay

#### Scenario: Shared error presentation
- **WHEN** a tool rejects input or an operation fails
- **THEN** the error appears inline near the field or action with the shared error style and is announced to assistive technology

### Requirement: Contextual action placement
Actions SHALL sit next to the content they act on: the Base64 copy action next to the output field, the QR code download action adjacent to the preview, and generation/download actions in the result area of the PDF tools. On wide viewports the main Documentos action (exportar, comprimir, gerar) SHALL sit in a sticky inspector beside the item grid; on phone-sized viewports it SHALL sit in a bottom action bar that remains visible above the bottom navigation and does not cover page content. There SHALL be a single instance of each primary action in the tab order.

#### Scenario: QR download near preview
- **WHEN** the QR preview is visible
- **THEN** the Baixar PNG action is adjacent to the preview card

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
The flatten-pages confirmation used by the PDF editor and Comprimir PDF SHALL be provided by one shared modal component with a labelled heading, dialog semantics, Escape/Cancelar dismissal that does not compress, and Continuar confirmation that proceeds with compression.

#### Scenario: Escape cancels flatten confirmation
- **WHEN** the flatten confirmation dialog is open and the user presses Escape or activates Cancelar
- **THEN** the dialog closes and no compression starts

#### Scenario: Continuar proceeds
- **WHEN** the flatten confirmation dialog is open and the user activates Continuar
- **THEN** the dialog closes and compression proceeds with the selected preset

### Requirement: Layered surfaces and scales
The interface SHALL use a shared scale of surface elevation, corner radii, spacing, and type sizes across all pages. Raised elements (cards, panels, menus, sticky bars, dialogs) SHALL be visually distinct from flat content through elevation, and the same tokens SHALL produce a coherent light-first appearance and a readable dark appearance. Motion SHALL be disabled or reduced under `prefers-reduced-motion`.

#### Scenario: Raised versus flat surfaces
- **WHEN** the user compares a tool card or panel with the page background on any tool page
- **THEN** the card is visually elevated above the background in both light and dark appearance

#### Scenario: Reduced motion
- **WHEN** the operating system requests reduced motion
- **THEN** hover lifts, transitions and page-enter animations do not run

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
