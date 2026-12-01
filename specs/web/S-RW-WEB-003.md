---
code: S-RW-WEB-003
title: "A job-stream hook follows the SSE events of a job"
type: WEB
status: implemented
summary: "useJobStream(id) opens an EventSource, exposes stage progress, the result or the failure, and closes the stream when done or unmounted."
refs:
  - frontend/src/features/wrapped/hooks/useJobStream.ts
  - frontend/src/features/wrapped/hooks/nextJobStreamState.ts
related:
  - S-RW-JOB-002
  - S-RW-WEB-002
tests:
  - T-RW-WEB-009
  - T-RW-WEB-010
  - T-RW-WEB-011
  - T-RW-WEB-012
  - T-RW-WEB-013
  - T-RW-WEB-014
  - T-RW-WEB-053
  - T-RW-WEB-054
  - T-RW-WEB-209
  - T-RW-WEB-226
---

## Intent

The wrapped page needs one hook that turns the SSE stream into a state machine the components read.

## Rules

- R1 When the hook mounts with an id, it shall open `/api/v1/wrapped/<id>/events` and report `connecting`.
- R2 When a `progress` event arrives, the hook shall report the stage and the counter it carries.
- R3 When a `result` event arrives, the hook shall report `done` with the Wrapped and close the stream.
- R4 When a `failed` or `cancelled` event arrives, the hook shall report `failed` with the code (`client.cancelled` for a cancelled job, which carries none) and close the stream.
- R5 When the component unmounts, the hook shall close the stream.
- R6 If an event body is not valid JSON, does not fit the event envelope, or lacks the field its type needs, the hook shall report `failed` with `client.invalidResponse`.
- R7 If the connection is closed for good without an end event (the browser will not retry, for instance an unknown job), the hook shall report `failed` with `client.network` and close the stream.
- R8 When a `progress` event carries a total, the hook shall report it with the counter, and zero when it carries none.
- R9 While the stage stays the same, the reported counter shall never decrease, even if an event carries a smaller one; a new stage starts from its own counter.

## Acceptance

- A1 (R1) Given an id, When the hook mounts, Then one EventSource is opened on the right URL and the state is `connecting`. [T-RW-WEB-009]
- A2 (R2) Given a progress event for stage commits with 200 fetched, When it arrives, Then the state shows it. [T-RW-WEB-010]
- A3 (R3) Given a result event, When it arrives, Then the state is `done`, the data is set and the stream is closed. [T-RW-WEB-011]
- A4 (R4) Given a failed event with code `repo.notFound`, When it arrives, Then the state is `failed` with that code. [T-RW-WEB-012]
- A5 (R5) Given an open stream, When the component unmounts, Then `close` was called. [T-RW-WEB-013]
- A6 (R6) Given a result event whose body is not JSON, When it arrives, Then the state is `failed` with that code. [T-RW-WEB-014]
- A7 (R4, R6) Given a cancelled event and a failed event without a failure, When each arrives, Then the states are `failed` with `client.cancelled` and `client.invalidResponse`. [T-RW-WEB-053]
- A8 (R7) Given an open stream, When the connection errors and is closed for good, Then the state is `failed` with `client.network` and `close` was called. [T-RW-WEB-054]
- A9 (R8) Given a progress event for commits with 200 fetched and a total of 5000, When it arrives, Then the state holds both; without a total it holds 0. [T-RW-WEB-209]
- A10 (R9) Given progress events for commits with 5000 then 336 fetched, When the second arrives, Then the counter is still 5000; When an event for the next stage with 3 arrives, Then the counter is 3. [T-RW-WEB-226]
