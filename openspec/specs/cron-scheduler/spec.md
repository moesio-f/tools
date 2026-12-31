# cron-scheduler Specification

## Purpose

Explain classic 5-field cron expressions entirely in the browser: type or paste an expression and get a live pt-BR description plus the next 5 runs in the browser timezone.

## Requirements

### Requirement: Parse classic 5-field expressions
The system SHALL parse exactly five whitespace-separated fields (minute 0-59, hour 0-23, day-of-month 1-31, month 1-12, day-of-week 0-6 with 7 normalized to 0 for Sunday). Each field SHALL accept `*`, single values, comma lists, ranges `a-b`, steps `*/n` and `a-b/n`, and comma lists mixing values, ranges, and stepped ranges. The parsed result SHALL be one non-empty set of integers per field.

#### Scenario: Steps, ranges, and lists
- **WHEN** the user enters `*/15 9-17/2 1,15 * 1-5`
- **THEN** the fields parse to {0,15,30,45}, {9,11,13,15,17}, {1,15}, all months, and {1,2,3,4,5}

#### Scenario: Sunday as 7
- **WHEN** the user enters `0 0 * * 7`
- **THEN** the day-of-week set is {0}

#### Scenario: Wrong field count
- **WHEN** the user enters four fields
- **THEN** parsing fails with an inline error and no description or next runs are shown

### Requirement: Names and aliases
The system SHALL accept case-insensitive month names `JAN`-`DEC` and weekday names `SUN`-`SAT` anywhere a value or range bound is allowed, and the aliases `@hourly`, `@daily` (also `@midnight`), `@weekly`, `@monthly`, and `@yearly` (also `@annually`) as a whole expression.

#### Scenario: Named range
- **WHEN** the user enters `0 9 * JAN-MAR MON-FRI`
- **THEN** the month set is {1,2,3} and the day-of-week set is {1,2,3,4,5}

#### Scenario: Daily alias
- **WHEN** the user enters `@daily`
- **THEN** the expression is equivalent to `0 0 * * *`

### Requirement: Inline validation errors
The system SHALL validate on every input change. Invalid input SHALL show an inline error in Brazilian Portuguese naming the field and value at fault, preserve the typed input for editing, and clear the description and next runs. Fixing the input SHALL clear the error and restore the outputs with no reload.

#### Scenario: Out-of-range value
- **WHEN** the user enters `61 * * * *`
- **THEN** an inline Portuguese error mentions the minute field, and no description or next runs are shown

#### Scenario: Zero step
- **WHEN** the user enters `*/0 * * * *`
- **THEN** an inline Portuguese error is shown and the input is preserved

#### Scenario: Recover by editing
- **WHEN** the user corrects an invalid expression
- **THEN** the error disappears and the description and next runs reappear

### Requirement: Portuguese description
For a valid expression the system SHALL show a one-sentence description in Brazilian Portuguese naming every restricted field with weekday and month names in Portuguese. When both day-of-month and day-of-week are restricted (neither is `*`), the description SHALL state that the job runs when either condition matches.

#### Scenario: Weekday morning
- **WHEN** the user enters `0 9 * * 1-5`
- **THEN** the description says it runs at 9h from Monday to Friday in Brazilian Portuguese

#### Scenario: Day-of-month OR day-of-week
- **WHEN** the user enters `0 0 15 * 1`
- **THEN** the description states it runs on day 15 or on Mondays (either condition)

#### Scenario: Every minute
- **WHEN** the user enters `* * * * *`
- **THEN** the description says it runs every minute, with no weekday or month restriction named

### Requirement: Next five runs
The system SHALL list the next 5 execution times strictly after the current time, computed in the browser's local timezone, formatted in Brazilian Portuguese. If no time matches within the search horizon (5 years), the system SHALL state that no upcoming run was found instead of showing dates or hanging.

#### Scenario: Next runs from a fixed now
- **WHEN** the now is 2026-01-05 09:14 local time and the expression is `*/15 * * * *`
- **THEN** the first listed run is 09:15 the same day, followed by 09:30, 09:45, 10:00, and 10:15

#### Scenario: Leap day
- **WHEN** the expression is `0 0 29 2 *` and the next Feb 29 is within the horizon
- **THEN** that Feb 29 00:00 is listed as the first run

#### Scenario: Impossible date
- **WHEN** the user enters `0 0 31 4 *` (April 31 never occurs)
- **THEN** the system states that no upcoming run was found

### Requirement: Field-by-field explanation
For a valid 5-field expression the system SHALL label each token under the input with its field name and range (minute 0-59, hour 0-23, day-of-month 1-31, month 1-12, day-of-week 0-7), and SHALL list each field's plain meaning in Brazilian Portuguese next to the sentence description. The page SHALL offer clickable example expressions that fill the input.

#### Scenario: Breakdown for a stepped weekday expression
- **WHEN** the user enters `*/15 9-17 * JAN-MAR MON-FRI`
- **THEN** the minute segment is explained as every 15 minutes, the hour segment mentions 9h and 17h, and the month and weekday segments name the Portuguese months and weekdays

#### Scenario: Example fills the input
- **WHEN** the user activates an example expression
- **THEN** the input shows that expression with its description, field breakdown, and next runs

### Requirement: URL sync
The system SHALL reflect the current expression in the URL as `#/cron?expr=<encoded>` on every change, without a page reload. Opening such a link SHALL pre-fill the expression, description, and next runs. An invalid expression in the URL SHALL be shown in the input with its inline error, leaving the page usable.

#### Scenario: Shared link pre-fills
- **WHEN** the user opens `#/cron?expr=0%209%20*%20*%201-5`
- **THEN** the input shows `0 9 * * 1-5` with its description and next runs

#### Scenario: Editing updates the hash
- **WHEN** the user edits the expression on the Cron page
- **THEN** the URL hash query reflects the new expression without reloading the page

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
