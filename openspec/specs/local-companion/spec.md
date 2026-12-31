# local-companion Specification

## Purpose

Defines the diagnostic behavior of the optional local companion program the HTTP requester uses to bypass CORS: request logging, redaction and verbosity options, failure reporting, and a reachability endpoint.

## Requirements

### Requirement: Stylized request log
The companion SHALL write one stylized line to stdout for every HTTP request it receives, including CORS preflights, rejected origins, and invalid target URLs. Each line SHALL include the local time, the HTTP method, the target URL (decoded), the `Origin` header when present, the resulting status, and the duration. Successful and failed forwarded requests SHALL also include the upstream response summary: status, content-type, and body size. When color output is enabled, the method SHALL be bold cyan, the status SHALL be bold and colored by class (2xx green, 3xx cyan, 4xx yellow, 5xx red, non-numeric yellow), and the timestamp, origin, arrow, and duration SHALL be dimmed. When stdout is not a terminal, the companion SHALL emit plain text without ANSI escape codes.

#### Scenario: Successful forward is logged
- **WHEN** the companion forwards a GET request to a reachable target
- **THEN** one log line shows the method, target URL, origin, upstream status, content-type, body size, and duration

#### Scenario: Preflight is logged
- **WHEN** the browser sends a CORS preflight OPTIONS request
- **THEN** a log line shows the preflight method, target URL, requested method and headers, origin, and the 204 status

#### Scenario: Rejected request is logged
- **WHEN** a request arrives with an origin outside the allowlist
- **THEN** a log line shows the method, origin, and the 403 status

#### Scenario: Plain output when not a TTY
- **WHEN** stdout is not a terminal
- **THEN** log lines contain no ANSI escape codes

#### Scenario: Summary line color roles
- **WHEN** a forwarded request completes with status 200 and color output is enabled
- **THEN** the method is bold cyan, the status is bold green, and the timestamp, origin, arrow, and duration are dimmed

### Requirement: Upstream failure and disconnect reporting
When forwarding to the upstream target fails, the companion SHALL log the underlying error cause on the request's log line, in addition to returning the 502 response. When the client disconnects before the upstream response has been fully sent, the companion SHALL log that the client disconnected and how long it waited.

#### Scenario: Upstream error cause is logged
- **WHEN** the upstream fetch fails, for example because the host cannot be resolved
- **THEN** the log line includes the error message or cause and the 502 status

#### Scenario: Client disconnect is logged
- **WHEN** the client closes the connection before the response finishes
- **THEN** the log line marks the request as a client disconnect with the elapsed time

### Requirement: Sensitive data redaction
By default the companion SHALL replace the values of sensitive request headers (`authorization`, `cookie`, `x-api-key`, `proxy-authorization`) with a masked placeholder in its log output. The companion SHALL accept an opt-in option that prints all request data unredacted. Forwarding to the upstream SHALL NOT be affected by redaction.

#### Scenario: Auth header is masked by default
- **WHEN** a forwarded request carries an `Authorization` header and full logging is not enabled
- **THEN** the log output does not contain the header value, while the upstream receives the original value

#### Scenario: Full transparency option
- **WHEN** the full-logging option is enabled and a request carries an `Authorization` header
- **THEN** the log output contains the header value

### Requirement: Verbose logging option
The companion SHALL accept an opt-in verbose option that adds request headers, response headers, and a body excerpt to the log output. Without the option, the log SHALL remain one line per request. When verbose output is enabled, details SHALL be printed below the request summary line as indented sections (`req.headers`, `res.headers`, `body`) with one header per line, not as JSON blobs. Section labels SHALL be bold cyan when color output is enabled, header names SHALL be cyan with values aligned in a column, body excerpt lines SHALL be plain un-dimmed text, and consecutive verbose request blocks SHALL be separated by a blank line.

#### Scenario: Verbose adds headers and body excerpt
- **WHEN** the verbose option is enabled and a request completes
- **THEN** the log shows the request summary line followed by indented request headers, upstream response headers, and an excerpt of the response body

#### Scenario: Verbose sections are styled
- **WHEN** verbose output is enabled with color output
- **THEN** section labels are bold cyan, header names are cyan with aligned values, and body lines are not dimmed

### Requirement: CLI interface
The companion SHALL accept command-line flags: `--port <port>` (reading `PORT` as fallback), `--debug` (fallback `COMPANION_DEBUG=1`), `--log-full` (fallback `COMPANION_LOG_FULL=1`), `--version`, and `--help`. Unknown options or invalid ports SHALL exit with a non-zero status and an error message.

### Requirement: Startup guidance
On startup the companion SHALL print a hint that if the page reports a failure while no request appears in the log, the browser blocked the request before it reached the companion (local network permission or origin restrictions), and SHALL print the options that control logging.

#### Scenario: Banner explains absent requests
- **WHEN** the companion starts
- **THEN** its banner states that requests blocked by the browser do not appear in the log and lists the listening address and logging options

### Requirement: Health endpoint
The companion SHALL answer `GET /health` with a 200 JSON response indicating it is running and allowed origins, without calling any upstream, and SHALL apply the same origin allowlist rules as other endpoints. The health request SHALL be logged like any other request.

#### Scenario: Health returns 200 without upstream
- **WHEN** a client sends `GET /health` from an allowed origin or with no origin
- **THEN** the companion responds 200 with a JSON body and makes no upstream request

#### Scenario: Health from disallowed origin is rejected
- **WHEN** a request for `/health` arrives with an origin outside the allowlist
- **THEN** the companion responds 403 and logs the rejection
