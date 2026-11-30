---
name: rw-spec-retro
description: Use to write specs for an area of Repo Wrapped that already exists (no spec yet) - read the code, docs and tests, write what the app really does, tag the tests that prove it. Not for new features (that is rw-spec).
---

# Spec an existing area (retro-spec)

Read `rw-spec` first (format, statuses, commands). A retro-spec describes **what the app does today**, proven by tests that already exist. It is not a wish list and not a refactor plan.

## Method, per capability

1. **Pick the area and the type** (`specs/spec-template.yaml` lists what each type covers). `just spec check` lists the code files, docs and test files no spec covers yet: that is the work list. List the capabilities from `docs/` (`docs/`), the routes (`backend/internal/adapter/httpapi/`), the Go code and the UI. One capability = one spec (3 to 10 rules). `just spec impact <paths>` shows what is already specified.
2. **Read the code and the existing tests of the capability**, not only the docs: the docs can be stale. Where docs and code disagree, the code (and a passing test) is the behavior; report the gap in the hand-over and fix the doc only if the user asks.
3. **Write the rules from observed behavior**: status codes, i18n keys, state fields, limits (constants), refusals. Quote the real identifiers (constants, error codes). A rule you cannot point to in code or a test is not written; list it in the hand-over.
4. **Link existing tests, tag them**: for each rule find the test that proves it. Give that test a code: `just spec next-test <GO|WEB|DEV>`, then put it at the start of the title (`t.Run("T-RW-GO-021 refuses an unknown host", ...)`). A title change is the only edit to a test; never change its body to fit the spec. If the title is used by a doc or a `-g` pattern, update that reference.
5. **No test proves a rule?** Either write the test now (rw-testing: from the spec, it must pass against current behavior) or leave the spec `approved` with the missing test codes planned in `Acceptance`, and list the gap in the hand-over. Never mark `implemented` with an unproven rule, and never delete a rule only because nothing tests it.
6. **Bugs found**: a behavior that is clearly a bug is not blessed and not written. Report it in the hand-over; write the intended rule only if the user said so.
7. `just spec status <code> implemented` (runs the check), `just spec index`.

## Rules for the work

- Parallel runs (subagents) split by **type** (each owns its folder `specs/<type>/`) and by **test file** (a test file is retitled by exactly one agent). Test-code numbers are allocated from disjoint ranges given in the brief, so two agents never take the same code; check with `just spec check` at the end.
- Only retitle tests that a rule really needs; do not tag everything. Untagged tests stay valid. A tagged title that names no spec fails the check (orphan). Run `just fmt` after retitling: longer titles reflow and the lint gate checks formatting.
- Specs say nothing about the version of an engine, adapter or tool (version agnostic).
- Do not touch behavior, docs content or test bodies in a retro-spec pass. If the code needs a fix, report it.
- Hand over per area: specs written, tests tagged, behaviors left out because nothing proves them, bugs seen, anything not proven.
