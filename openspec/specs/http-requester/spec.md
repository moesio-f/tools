# http-requester Specification

## Purpose

A minimal, memory-only HTTP requester that runs in the browser: compose one request (method, URL, header rows, optional body), send it directly to the user-entered URL, and render the response by kind (JSON, HTML, image, text, or binary download) with an honest explanation when the browser will not expose a response.

## Requirements
### Requirement: Request composition

The page SHALL offer a method selector (GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS), a URL field that starts empty, and repeatable header rows with key and value fields that the user can add and remove. A URL typed without a scheme SHALL be sent as `https://` plus the typed value. Rows with an empty key SHALL be ignored. The body field SHALL be shown only for POST, PUT, and PATCH, and its content SHALL be sent exactly as typed. An invalid URL SHALL show an inline error in Brazilian Portuguese and SHALL NOT send any request.

#### Scenario: Header rows compose the request headers
- **WHEN** the user fills two header rows and leaves a third row empty
- **THEN** the sent request carries exactly the two filled headers and no empty header

#### Scenario: Bare hostname gets a scheme
- **WHEN** the user types `example.com/path` with no scheme and sends
- **THEN** the request goes to `https://example.com/path`

#### Scenario: Body hidden for GET
- **WHEN** the method is GET or HEAD
- **THEN** no body field is shown and no body is sent

#### Scenario: Invalid URL blocks sending
- **WHEN** the user types a URL that cannot be parsed and activates send
- **THEN** an inline Portuguese error appears and no network request is made

### Requirement: Sending and cancellation

Activating send SHALL start exactly one request and SHALL disable editing actions that would duplicate it while in flight. While a request is in flight the page SHALL offer a cancel action; cancelling SHALL abort the request and show a cancelled state in Brazilian Portuguese, distinct from an error.

#### Scenario: Cancel an in-flight request
- **WHEN** the user activates cancel while a request is in flight
- **THEN** the request is aborted, the page returns to idle, and a cancelled message is shown instead of an error

### Requirement: Response rendering by kind

For a received response the page SHALL show a body view chosen by content kind: JSON bodies (by content type or by successful JSON parse) pretty-printed with a raw toggle, HTML bodies as a sandboxed preview with a source toggle where scripts cannot run and the preview cannot access this app origin, image bodies as an image, text-like bodies as plain text, and any other body as metadata with a download action and no garbled text dump. A copy action SHALL copy the text body where one exists.

#### Scenario: JSON is pretty-printed and can toggle to raw
- **WHEN** the response is JSON
- **THEN** the body view shows indented JSON, and the user can switch to the exact raw text and back

#### Scenario: HTML previews without running scripts
- **WHEN** the response is HTML
- **THEN** the body view defaults to a sandboxed preview in which scripts do not run, and a source toggle shows the raw HTML as text

#### Scenario: HTML preview can go full-screen
- **WHEN** the response is HTML and the user activates the full-screen action in the preview
- **THEN** the preview fills the screen until the user exits full-screen, with scripts still not running

#### Scenario: Image renders as an image
- **WHEN** the response content type is an image type
- **THEN** the body view shows the image itself

#### Scenario: Binary offers a download instead of text
- **WHEN** the response is neither JSON, HTML, image, nor text-like
- **THEN** the body view shows the content type and size with a download action, and no decoded gibberish

### Requirement: Response metadata and headers

The page SHALL show the response status (including for 4xx and 5xx responses, which are responses, not network errors), the final URL after redirects, the elapsed time, and the body size using the shared byte formatter. A headers view SHALL list the response headers the browser exposes, without claiming to list headers the browser withheld.

#### Scenario: Error status still renders as a response
- **WHEN** the server replies with status 404 and a JSON body
- **THEN** the page shows the 404 status and the rendered JSON body, with no network error message

#### Scenario: Headers view lists exposed headers only
- **WHEN** the user opens the headers view
- **THEN** every header the browser exposed is listed with its value, and withheld headers are simply absent

### Requirement: Network failure explanation

When no readable response arrives (server unreachable, offline, mixed content, or CORS refusal), the page SHALL show a plain-language explanation in Brazilian Portuguese naming those possible causes, SHALL warn that the request may still have reached the server, and SHALL NOT claim a specific cause it cannot know. A plain `http://` target from this `https://` origin SHOULD be flagged before sending.

#### Scenario: Unreadable response is explained, not faked
- **WHEN** the browser refuses to expose the response
- **THEN** the page explains CORS, mixed content, and connectivity as possible causes in Portuguese, warns the request may have been processed, and shows no fabricated status or body

### Requirement: Memory only, direct by default

The requester SHALL keep the composed request and the last response only in memory: no storage, cookies, history, collections, or pre-filled URL, and a reload SHALL lose both. By default the request SHALL go directly from the browser to the user-entered URL, with no intermediary and no analytics, and the page SHALL state this in Brazilian Portuguese next to the form, including that some servers refuse cross-origin reading (CORS). The only intermediary exception is the opt-in local companion mode in the next requirement.

#### Scenario: Reload loses everything
- **WHEN** the user reloads the page after a completed request
- **THEN** the form and response are empty and the URL field has no pre-filled value

#### Scenario: No intermediary carries the default request
- **WHEN** the user sends a request with companion mode off
- **THEN** the only network destination is the host of the entered URL, with no proxy request to any other service

### Requirement: Optional local companion mode

The page SHALL offer a companion toggle that is off by default and an editable endpoint template field, pre-filled with a loopback companion URL containing a `{url}` token, also kept only in memory. While the toggle is on, the page SHALL prominently warn in Brazilian Portuguese that the request is routed through a program running on the user's own machine, that this program sees the full request (headers and body) and the response, and that only a trusted companion obtained from this repository's source should be run. Sending with the toggle on SHALL replace the `{url}` token with the encoded target URL and send the composed request to that endpoint; a template without the token SHALL show an inline error in Brazilian Portuguese and send nothing. The page SHALL NOT start the companion itself, bundle any provider account or API key, or send traffic anywhere else.

#### Scenario: Warning is visible while companion mode is on
- **WHEN** the user turns the companion toggle on
- **THEN** a warning is shown stating that the request goes through a program on the user's own machine, that it sees the request and response, and that only a trusted companion should be run

#### Scenario: Companion send uses the template
- **WHEN** the toggle is on, the template contains `{url}`, and the user sends
- **THEN** the request goes to the endpoint produced by substituting the encoded target URL, and the response renders as usual

#### Scenario: Companion not running is explained
- **WHEN** the toggle is on and the companion is not running on this machine
- **THEN** the network failure explanation is shown and no fabricated response appears

#### Scenario: Template without token blocks sending
- **WHEN** the toggle is on, the template lacks `{url}`, and the user activates send
- **THEN** an inline Portuguese error appears and no network request is made

### Requirement: Clear request and response
The HTTP requester SHALL offer a "Limpar" control when the form or response has non-default state. Activating it SHALL reset the method to GET, empty the URL, headers (leaving one empty row), and body, turn companion mode off with the default endpoint template, and clear the response, its download URL, errors, cancelled state, and response view toggles, without reloading the page. The control SHALL be disabled while a request is in flight.

#### Scenario: Clear after a response
- **WHEN** a request has produced a response and the user activates Limpar
- **THEN** the response disappears, the method returns to GET, and the URL, headers, body, companion toggle, and errors return to their initial state

#### Scenario: Clear disabled while sending
- **WHEN** a request is in flight
- **THEN** the Limpar control is disabled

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
