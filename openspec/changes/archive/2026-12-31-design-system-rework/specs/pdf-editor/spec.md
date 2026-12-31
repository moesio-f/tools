## ADDED Requirements

### Requirement: Clear workspace
The PDF editor SHALL offer a "Limpar" control when the workspace has pages or an error is present. Activating it SHALL remove all pages and loaded sources from the workspace and worker, clear selection, range input, export result, errors, drag state, and restore the default compression preset, returning to the empty dropzone with export disabled. The control SHALL be disabled while files are loading or an export is running.

#### Scenario: Clear loaded PDFs
- **WHEN** the workspace contains pages from one or more PDFs and the user activates Limpar
- **THEN** the workspace returns to the empty dropzone, export is disabled, and another PDF can be added afterward

#### Scenario: Clear after export
- **WHEN** an export result is shown for a loaded PDF and the user activates Limpar
- **THEN** the result summary disappears along with the pages and selection

#### Scenario: Clear disabled while exporting
- **WHEN** an export is in progress
- **THEN** the Limpar control is disabled
