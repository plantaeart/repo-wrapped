---
code: S-RW-DOMAIN-003
title: A period is a [from, until) range of UTC days, open on either side
type: DOMAIN
status: implemented
summary: A request may carry a from and a to day; the filter turns them into [From, Until), refuses a reversed, future or pre-1970 period.
refs:
  - backend/internal/domain/filter.go
  - backend/internal/domain/wrapped_request.go
  - backend/internal/domain/request_errors.go
related:
  - S-RW-API-002
  - S-RW-ANALYSIS-005
tests:
  - T-RW-GO-200
  - T-RW-GO-201
  - T-RW-GO-202
  - T-RW-GO-330
---

## Intent

A Wrapped can cover a time span instead of the whole history. The caller names days (UTC), the analysis works on an instant range whose end is exclusive, and either side may be left open.

## Rules

- R1 When a filter has a `From` and/or an `Until`, the system shall include an instant at or after `From` and before `Until`; a zero bound leaves that side open.
- R2 When a filter has neither bound, the system shall report that it has no period.
- R3 When a request carries a `To` day, the system shall end its period at the start of the day after it, so the whole `To` day is included; without `To` the end stays open.
- R4 If `From` is after `To`, or `To` or `From` is after the current UTC day, the system shall refuse the request with `ErrInvalidPeriod`; today as `To`, one single day and no period at all are valid.
- R5 If `From` or `To` is before 1970-01-01 (UTC), the system shall refuse the request with `ErrInvalidPeriod`, so no stored instant can overflow; 1970-01-01 itself is valid.

## Acceptance

- A1 (R1, R2) Given a filter from Jan 1 to Jan 3, When instants around both bounds are tested, Then the first bound is included and the second excluded; an empty filter contains anything and has no period, and a filter with only `Until` has one. [T-RW-GO-200]
- A2 (R3) Given a request from Jan 1 to Jan 3, When its filter is built, Then `Until` is Jan 4 at midnight; with no `To`, `Until` is zero. [T-RW-GO-201]
- A3 (R4) Given a reversed period and a `To` tomorrow, When validated, Then both give `ErrInvalidPeriod`; today as `To`, a one-day period and an open request validate. [T-RW-GO-202]
- A4 (R4, R5) Given a `From` in year 1, a `To` on 1969-12-31 and a `From` tomorrow, When validated, Then each gives `ErrInvalidPeriod`; 1970-01-01 as both bounds validates. [T-RW-GO-330]
