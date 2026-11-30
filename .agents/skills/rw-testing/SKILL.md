---
name: rw-testing
description: Use when writing or fixing tests in Repo Wrapped. Test-first workflow, where each kind of test lives (Go, web, spec tooling), how test codes go in titles. No e2e tests.
---

# Testing

## Workflow (required)

Write the failing test from the spec first, run it and see it fail for the expected reason, implement, re-run green, then `rw-verify`. A bug fix starts with a test that reproduces it. Test behavior a caller or user can see; no tests for wiring, copies or wording. There are no end-to-end tests in this project.

## Test codes (spec-driven)

A test that proves a spec's Acceptance item starts its title with a code. Get the next free one with `just spec next-test <KIND>`; the spec names it in `Acceptance` and `tests:` (`rw-spec`).

| Kind | Files | Title |
| ---- | ----- | ----- |
| `GO` | `backend/**/*_test.go` | `t.Run("T-RW-GO-014 refuses an unknown host", ...)` (Go test function names cannot hold dashes, so the code lives in the subtest title) |
| `WEB` | `frontend/src/**/*.test.ts(x)` | `it('T-RW-WEB-004 shows the first slide', ...)` |
| `DEV` | `.agents/skills/*/scripts/**/*.dev.spec.ts` | the tooling that lives with a skill (spec, plan, web checks), run with vitest (`just test-dev`) |

## Where tests live

- Go: next to the code (`foo.go` / `foo_test.go`), table-driven, `httptest` for handlers, fakes written by hand for ports (no mocking framework). Run: `just test-go`.
- Web: next to the component (`Foo.tsx` / `Foo.test.tsx`), Vitest + Testing Library, query by role/text. Run: `just test-web`.
- A test double of a port lives in a `testdoubles` package of the same module, one type per file.
