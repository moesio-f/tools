## ADDED Requirements

### Requirement: Clear request and response
The HTTP requester SHALL offer a "Limpar" control when the form or response has non-default state. Activating it SHALL reset the method to GET, empty the URL, headers (leaving one empty row), and body, turn companion mode off with the default endpoint template, and clear the response, its download URL, errors, cancelled state, and response view toggles, without reloading the page. The control SHALL be disabled while a request is in flight.

#### Scenario: Clear after a response
- **WHEN** a request has produced a response and the user activates Limpar
- **THEN** the response disappears, the method returns to GET, and the URL, headers, body, companion toggle, and errors return to their initial state

#### Scenario: Clear disabled while sending
- **WHEN** a request is in flight
- **THEN** the Limpar control is disabled
