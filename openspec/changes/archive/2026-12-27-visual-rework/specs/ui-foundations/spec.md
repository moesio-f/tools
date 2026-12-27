## MODIFIED Requirements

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

### Requirement: Consistent document editing actions
The PDF editor and Images-to-PDF SHALL use the same Brazilian Portuguese vocabulary and iconography for reordering and removing items. The move actions' accessible names SHALL read "Mover para antes" and "Mover para depois" and the removal action's SHALL read "Remover", with the removal action in shared destructive/error styling. On larger viewports these labels SHALL be visible text; on small or touch viewports the actions MAY be icon-only with at least 44px targets, keeping the full wording as the accessible name and tooltip. Touch users SHALL be able to reorder and remove without relying on hover.

#### Scenario: Same wording for reorder and removal
- **WHEN** the user compares page actions in the PDF editor and image actions in Images-to-PDF
- **THEN** both expose move-before/move-after accessible wording with directional icons and a Remover action in error styling

#### Scenario: Icon-only actions on small viewports
- **WHEN** the user uses a phone-sized or coarse-pointer viewport
- **THEN** item actions render as icon buttons of at least 44px whose accessible names still read "Mover para antes", "Mover para depois" and "Remover"

## ADDED Requirements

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
