# Spec-driven development

The specs in `specs/` are the source of truth of what Repo Wrapped does. The tests and the code follow them, never the other way round. `specs/INDEX.md` is the one-page map of every spec; `specs/TESTS.md` lists every test code. Both are generated.

## The loop

1. **Spec.** `just spec new <TYPE> "<title>"` scaffolds a draft in `specs/<type>/S-RW-<TYPE>-NNN.md`: intent, rules (`R1`...), invariants, acceptance cases (`A1`...). The rules of the format are in `specs/spec-template.yaml`.
2. **Accept.** The owner reads the draft and accepts it; the status goes to `approved` (`just spec status <code> approved`). Nothing is built before that.
3. **Red test.** `just spec next-test GO` (or `WEB`, `DEV`) gives the next free code. The test carries it, `T-RW-GO-NNN`, in its `t.Run` title (Go) or its `it(...)` title (web), and the spec names it on the acceptance case it checks. Run the test: it must fail for the right reason.
4. **Code.** The smallest change that makes the test pass, in the layer the rule belongs to (`docs/architecture.md`).
5. **Check.** `just spec check` validates the specs, the test codes in titles against the specs and the generated files. `just spec index` regenerates `INDEX.md` and `TESTS.md`.
6. **Implemented.** Status `implemented`, then `just verify` (spec check, spec tooling tests, Go and web lint, typecheck, tests) must be green.

Other commands: `just spec show <code>` (a spec and its neighbours), `just spec impact [path...]` (which specs cover the changed files), `just spec audit` (code no spec covers, specs that may be stale or too big), `just spec remove <code> --reason ...` (a tombstone: a code is never reused).

## Worked example: S-RW-API-002

`specs/api/S-RW-API-002.md`, "POST /api/v1/wrapped validates the request and starts a job".

- Rule R2: if the body is not JSON, has an unknown field or a wrong type, the answer is 400 with code `request.invalidBody`.
- Acceptance A2: given `nope`, `{"url":1}` and `{"extra":true}`, each answer is 400 `request.invalidBody`. `[T-RW-GO-111]`
- Red test: `backend/internal/adapter/httpapi/start_wrapped_handler_test.go`, subtest `T-RW-GO-111 refuses a body that is not the expected JSON`. It posts those bodies through the real router and fails until the handler decodes strictly.
- Code: `backend/internal/adapter/httpapi/decode_json.go` (`DisallowUnknownFields`, one value only) returns `domain.ErrInvalidBody`; `problem_mapper.go` maps it to 400.
- The spec lists those files in its `refs`, so `just spec impact` finds it when one of them changes, and `just spec check` fails if a ref disappears or a code in the spec has no test.

A behavior change starts the same way: edit the spec (or add one), get it accepted, then the red test, then the code.
