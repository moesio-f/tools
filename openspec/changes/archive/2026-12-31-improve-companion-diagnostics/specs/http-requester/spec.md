## ADDED Requirements

### Requirement: Failure diagnostics in the page
When a request made with companion mode on fails before a response is read, the page SHALL show the underlying error message, when the browser provides one, and SHALL show the state of the loopback/local-network permission, when the browser exposes it, together with guidance in Brazilian Portuguese to re-enable that permission in the site settings when it is denied. When companion mode is on, the failure area SHALL offer a "Testar companion" control that requests the companion's `/health` endpoint derived from the configured template's origin and reports whether the companion is reachable, distinguishing a browser block from an upstream failure.

#### Scenario: Permission denied is named
- **WHEN** a companion-mode request fails and the browser reports the loopback network permission as denied
- **THEN** the failure panel states that permission is denied and tells the user to re-enable local network access in site settings

#### Scenario: Underlying error is shown
- **WHEN** a companion-mode request fails and the browser provides an error message
- **THEN** the failure panel includes that error message

#### Scenario: Test companion reports reachability
- **WHEN** the user activates "Testar companion" while companion mode is on and the companion is running and allowed
- **THEN** the page reports that the companion is reachable, and when the request fails it reports that the companion was not reached

#### Scenario: Test companion derived from template
- **WHEN** the endpoint template points to a loopback origin other than the default port
- **THEN** the reachability test requests `/health` on that same origin
