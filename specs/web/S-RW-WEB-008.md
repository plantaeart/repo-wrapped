---
code: S-RW-WEB-008
title: The period choice expands to from and to days
type: WEB
status: implemented
summary: All time, a year, a month or a custom range become optional from/to days, never after today, or are rejected when invalid.
refs:
  - frontend/src/features/home/components/periodRange.ts
  - frontend/src/features/home/components/periodYears.ts
  - frontend/src/features/home/components/periodChoice.ts
  - frontend/src/features/home/components/periodMode.ts
  - frontend/src/features/home/components/defaultPeriodChoice.ts
  - frontend/src/shared/api/wrappedPeriod.ts
related:
  - S-RW-WEB-005
  - S-RW-UI-010
  - S-RW-DOMAIN-003
tests:
  - T-RW-WEB-200
  - T-RW-WEB-201
  - T-RW-WEB-202
  - T-RW-WEB-203
  - T-RW-WEB-204
  - T-RW-WEB-232
---

## Intent

The home page lets one pick the span of the Wrapped. This is how a choice (all time, a year, a month, a custom range) becomes the `from` and `to` days of the request.

## Rules

- R1 When all time is chosen, the choice shall give no day; when a past year or month is chosen, it shall give its first and last day.
- R2 When a custom range is chosen, the choice shall give each bound that is filled and leave an empty one open.
- R3 If a period would end after today, the choice shall end it today (the current year, the current month, a future end).
- R4 If the start is after the end, the start is in the future or the month is missing, the choice shall be invalid.
- R6 If a bound is before 1970-01-01, the choice shall be invalid, and the custom date inputs shall not offer an earlier day.
- R5 When the years to offer are listed, the list shall run from the current year back to the year the repository was created, or over a fixed span when the creation date is unknown.

## Acceptance

- A1 (R1) Given all time, 2023, February 2024 and December 2023, When expanded, Then the result is empty, 2023-01-01 to 2023-12-31, 2024-02-01 to 2024-02-29 and 2023-12-01 to 2023-12-31. [T-RW-WEB-200]
- A2 (R2) Given a custom range with both, only the start, only the end and no bound, When expanded, Then each filled bound is kept and an empty one is absent. [T-RW-WEB-201]
- A3 (R3) Given today is 2025-06-15 and the year 2025, the month 2025-06 and a custom end in 2030, When expanded, Then each ends on 2025-06-15. [T-RW-WEB-202]
- A4 (R4) Given a reversed custom range, a start in the future and a missing month, When expanded, Then each is invalid. [T-RW-WEB-203]
- A5 (R5) Given a repository created in 2023, in the current year and with no known date, When the years are listed, Then they are 2025 to 2023, 2025 only, and a fixed span starting at 2025. [T-RW-WEB-204]
- A6 (R6) Given a custom start of 0001-01-01 and a custom end of 1969-12-31, When expanded, Then each is invalid; a start of 1970-01-01 is kept. [T-RW-WEB-232]
