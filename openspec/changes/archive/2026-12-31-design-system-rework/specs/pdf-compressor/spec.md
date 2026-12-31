## ADDED Requirements

### Requirement: Clear loaded PDF
The PDF compressor SHALL offer a "Limpar" control when a PDF is loaded or an error is present. Activating it SHALL remove the loaded source from the worker, clear the compression result and its download URL, errors, drag state, and restore the balanced preset, returning the page to its empty dropzone with compression disabled. The control SHALL be disabled while a file is loading or compression is running.

#### Scenario: Clear and load another PDF
- **WHEN** a PDF is loaded and the user activates Limpar
- **THEN** the loaded file and any result disappear, the balanced preset is selected, and another PDF can be loaded

#### Scenario: Clear disabled while compressing
- **WHEN** compression is in progress
- **THEN** the Limpar control is disabled
