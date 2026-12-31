## MODIFIED Requirements

### Requirement: Inline validation errors
If the Base64 input cannot be decoded (illegal characters for the active alphabet, a length that no padding can fix, or non-canonical unused padding bits in the final character), the system SHALL show an inline error in Brazilian Portuguese next to the output area, clear the invalid output, and keep the app usable (no crash, input preserved for editing). Valid unpadded input SHALL still be accepted and decoded.

#### Scenario: Illegal character
- **WHEN** the user decodes "aGVsbG8!!" with the URL-safe toggle off
- **THEN** the output area shows an inline Portuguese error and no output

#### Scenario: Non-canonical padding bits are rejected
- **WHEN** the user decodes "AB" or "AB==" with the URL-safe toggle off
- **THEN** the output area shows an inline Portuguese error, the output is empty, and no control character is produced

#### Scenario: Valid unpadded input is accepted
- **WHEN** the user decodes "aGVsbG8" (unpadded) or "TWE"
- **THEN** the output shows the decoded text with no error

#### Scenario: Recover by editing
- **WHEN** the user fixes the invalid input
- **THEN** the error disappears and the output reappears

## ADDED Requirements

### Requirement: Clear input
The Base64 tool SHALL offer a "Limpar" control when the input or a copy error is present. Activating it SHALL clear the input, output, and inline errors without changing the selected direction or the URL-safe toggle and without reloading the page.

#### Scenario: Clear both fields
- **WHEN** the input has text and the user activates Limpar
- **THEN** the input and output are empty, no error is shown, and the direction and URL-safe toggle keep their values
