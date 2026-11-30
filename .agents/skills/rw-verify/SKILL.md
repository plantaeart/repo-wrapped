---
name: rw-verify
description: Use before declaring any change done, and after every fix loop. Runs the deterministic gate (spec check, then Go and web lint, build and tests for the parts that exist) and reports PASS/FAIL per step.
---

# Verify

On a fresh clone run `just setup` first. Run `just verify` (or `bash .agents/skills/rw-verify/scripts/verify.sh`). Steps, in order: `spec` (`just spec check`), `dev-test` (`just test-dev`, the spec tooling tests), then for `backend/` (when it exists) `go-lint`, `go-test`, and for `frontend/` (when it exists) `web-lint`, `web-typecheck`, `web-test`. Every step prints its **raw, unfiltered** output (never pipe a verification through grep/head/tail), then the script prints PASS/FAIL per step and exits 1 at the first failure.

On FAIL: fix the cause, never the test unless the test itself is wrong, rerun that one step (`just spec check`, `just lint-go`, ...), then the whole gate once at the end.

Not covered by the gate: the visual look of the web app and a real GitHub call; do both yourself when your change touches them.
