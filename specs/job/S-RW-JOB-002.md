---
code: S-RW-JOB-002
title: "Job events stream over SSE and a late client replays them"
type: JOB
status: implemented
summary: "GET /api/v1/wrapped/{id}/events sends progress, result, failed and cancelled events, replays history, heartbeats, ends after the last."
refs:
  - backend/internal/adapter/httpapi/job_events_handler.go
  - backend/internal/adapter/httpapi/sse_writer.go
  - backend/internal/adapter/httpapi/job_event_dto.go
  - backend/internal/domain/job_event_type.go
related:
  - S-RW-JOB-001
  - S-RW-JOB-005
tests:
  - T-RW-GO-102
  - T-RW-GO-103
  - T-RW-GO-104
  - T-RW-GO-105
  - T-RW-GO-106
  - T-RW-GO-107
  - T-RW-GO-108
  - T-RW-GO-109
  - T-RW-GO-253
---

## Intent

The browser follows a job with `EventSource`. The stream must work for a client that connects late, survive idle periods behind proxies, and release its resources when the client leaves.

## Rules

- R1 When a client connects, the system shall answer 200 `text/event-stream` with `Cache-Control: no-cache` and send the events the job already published, then the new ones.
- R2 When the job ends, the system shall send one terminal event (`result`, `failed` or `cancelled`) and close the stream.
- R3 While the job is idle, the system shall send a comment line every heartbeat interval.
- R4 If the job id does not exist, the system shall answer 404 problem+json with code `job.notFound`.
- R5 When the client disconnects, the system shall remove its subscription and stop its goroutine.
- R6 When every event carries an `id` (its sequence number) and the client reconnects with `Last-Event-ID`, the system shall send only the later events.
- R7 When `JobEventType` is decoded, the system shall apply the strict enum rule of S-RW-DOMAIN-002.
- R8 When a progress event carries a total, the system shall send it in the event (`total`, omitted or zero while unknown).

## Invariants

- I1 The SSE route is not cut by the server write timeout, while every other route is.

## Acceptance

- A1 (R1) Given a job with two published events, When a client connects, Then it receives those two then the next one published. [T-RW-GO-102]
- A2 (R2) Given a job that succeeds, When a client reads the stream, Then the last event is `result` and the body ends. [T-RW-GO-103]
- A3 (R3) Given a quiet job and a short test interval, When the client waits, Then it receives `: heartbeat` lines. [T-RW-GO-104]
- A4 (R4) Given an unknown id, When events are requested, Then the status is 404 and the code is `job.notFound`. [T-RW-GO-105]
- A5 (R5) Given a connected client, When its request context is cancelled, Then the store reports no subscriber and the handler returns. [T-RW-GO-106]
- A6 (R6) Given a job with five events, When a client connects with `Last-Event-ID: 3`, Then it receives events 4 and 5 only. [T-RW-GO-107]
- A7 (R7) Given `progress` and `other`, When parsed, Then the first succeeds and the second fails. [T-RW-GO-108]
- A8 (I1) Given a server write timeout shorter than the heartbeat times two, When the stream runs, Then it stays open while a normal route past the timeout is cut. [T-RW-GO-109]
- A9 (R8) Given a job with a progress event of count 2 and total 8, When its events are streamed, Then the event holds `"total":8`. [T-RW-GO-253]
