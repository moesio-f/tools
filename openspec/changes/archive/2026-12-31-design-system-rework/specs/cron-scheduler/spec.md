## ADDED Requirements

### Requirement: Large signature expression input
The Cron page SHALL present the expression input as a large centered monospace field whose font size scales responsively from about 20px on narrow viewports up to 28px on desktop. Shared input defaults SHALL NOT override that responsive text size, and the per-field token row SHALL stay aligned beneath the input.

#### Scenario: Signature size on desktop
- **WHEN** the user opens the Cron page on a wide viewport
- **THEN** the expression input renders at the large signature size (about 28px), not the small default field size

#### Scenario: Signature size on phone
- **WHEN** the user opens the Cron page on a phone-sized viewport
- **THEN** the expression input renders at the responsive minimum (about 20px) and remains centered

### Requirement: Reset to default expression
The Cron page SHALL offer a "Restaurar padrão" control that resets the expression to `0 9 * * 1-5`, clears any copy error, and updates the URL hash to reflect the default expression. The control SHALL be disabled while the expression is already the default and no copy error is present.

#### Scenario: Reset edited expression
- **WHEN** the user edits the expression to `*/15 * * * *` and activates Restaurar padrão
- **THEN** the input shows `0 9 * * 1-5`, its description and next runs update, and the URL hash carries the default expression

#### Scenario: Default state disables reset
- **WHEN** the page opens with the default expression and no copy error
- **THEN** Restaurar padrão is disabled
