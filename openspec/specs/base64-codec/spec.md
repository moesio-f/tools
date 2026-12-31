# base64-codec Specification

## Purpose

Bidirectional Base64 for pasted text: live encode and decode, UTF-8 safe, URL-safe variant, and inline errors.

## Requirements

### Requirement: Live encode and decode
The system SHALL encode the input text to Base64 and decode Base64 input back to text, recomputing the output on every input change with no button press. Encoding SHALL round-trip any UTF-8 text exactly, including accented characters and emoji. Empty input SHALL produce empty output with no error.

#### Scenario: Round trip with accents and emoji
- **WHEN** the user encodes "José 🦕" and decodes the result back
- **THEN** the decoded text is exactly "José 🦕"

#### Scenario: Live output
- **WHEN** the user types one more character into a non-empty input
- **THEN** the output updates immediately to reflect it

#### Scenario: Empty input
- **WHEN** the input is empty
- **THEN** the output is empty and no error is shown

### Requirement: Direction control
The system SHALL offer an explicit direction control with the states "Codificar" (text to Base64) and "Decodificar" (Base64 to text), and a swap action that moves the current output into the input and recomputes.

#### Scenario: Swap fields
- **WHEN** the user activates the swap action while decoding
- **THEN** the output text becomes the input, the direction stays "Decodificar" unless the swapped content is now invalid, and the output recomputes

### Requirement: URL-safe alphabet
The system SHALL offer a URL-safe toggle. When on, encoding SHALL use `-` and `_` in place of `+` and `/` and SHALL NOT emit padding `=`; decoding SHALL accept URL-safe input with or without padding. The toggle SHALL NOT affect the standard alphabet when off.

#### Scenario: URL-safe output
- **WHEN** the user encodes any text with the URL-safe toggle on
- **THEN** the output contains no `+`, `/` or `=` characters

#### Scenario: Decode a JWT-style segment
- **WHEN** the user decodes a URL-safe Base64 segment taken from a JWT (no padding)
- **THEN** the system decodes it as if padding were present

#### Scenario: Standard alphabet
- **WHEN** the toggle is off
- **THEN** encoding produces the standard alphabet with padding

### Requirement: Whitespace-tolerant decode
When decoding, the system SHALL ignore spaces, tabs, line breaks and carriage returns in the input before parsing, so Base64 copied from terminals with wrapped lines decodes cleanly.

#### Scenario: Line-wrapped input
- **WHEN** the user pastes Base64 broken into multiple lines
- **THEN** the system decodes it as if the whitespace were not there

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

### Requirement: Clear input
The Base64 tool SHALL offer a "Limpar" control when the input or a copy error is present. Activating it SHALL clear the input, output, and inline errors without changing the selected direction or the URL-safe toggle and without reloading the page.

#### Scenario: Clear both fields
- **WHEN** the input has text and the user activates Limpar
- **THEN** the input and output are empty, no error is shown, and the direction and URL-safe toggle keep their values

### Requirement: Copy output
The system SHALL provide a copy action on the output that copies the output to the clipboard and confirms it with a visible feedback message in Brazilian Portuguese, and SHALL report failure if the clipboard is unavailable.

#### Scenario: Copy and confirm
- **WHEN** the output is valid and the user activates copy
- **THEN** the clipboard holds the output text and a confirmation message appears
