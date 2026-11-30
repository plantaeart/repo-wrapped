---
name: rw-spec
description: Use before changing what Repo Wrapped does (new feature, refactor, bug fix), and whenever a spec, a spec code (S-RW-...), a test code (T-RW-...) or specs/INDEX.md is involved. Spec-driven development - read the specs, specify or update first, user validates, then tests and code, validate with `just spec check`.
---

# Specs (spec-driven development)

The spec is the source of truth of what Repo Wrapped does; the code and the tests follow it, never the other way round. `specs/INDEX.md` is the one-page map of the whole app: **read it first** (it replaces re-reading the docs and the tests to find out what exists), then `just spec show <code>` for the specs you touch.

## Where things are

| What                             | Where                                                                                                                                              |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| The rules every spec must follow | `specs/spec-template.yaml` (types, statuses, sections, test kinds; validated by `.agents/skills/rw-spec/scripts/spec/template.ts`). Change it there, never in the checker |
| A spec                           | `specs/<type dir>/S-RW-<TYPE>-NNN.md`: YAML frontmatter + fixed sections                                                                          |
| The generated summary            | `specs/INDEX.md` (one row per spec) and `specs/TESTS.md` (every test code); never edit: `just spec index`                                          |
| The tooling                      | `scripts/spec.ts`, `scripts/spec/*` in this skill's folder (`.agents/skills/rw-spec/scripts/`, specs beside it); `just spec <command>`                                                                       |
| The concept doc                  | `docs/spec-driven.md`                                                                                                                              |

Types: API, DOMAIN, PROVIDER, ANALYSIS, JOB, WEB, UI, DEV (the list and what each covers is in the template). One spec = one capability (3 to 10 rules), not one rule and not a whole feature area.

## A spec

```md
---
code: S-RW-CHAT-001
title: A repo URL resolves to exactly one provider # 80 characters at most
type: CHAT # equals the TYPE in the code
status: implemented # draft | approved | implemented | deprecated | removed
summary: One line, 140 characters at most.
refs: # docs and code the spec describes; paths must exist
  - docs/architecture.md
related: # other spec codes
  - S-RW-DOMAIN-003
tests: # exactly the codes named in Acceptance
  - T-RW-GO-021
---

## Intent

## Rules

- R1 When ..., the system shall ...

## Invariants

- I1 No URL is ever claimed by two providers.

## Acceptance

- A1 (R1, I1) Given ..., When ..., Then .... [T-RW-GO-021]

## Decisions

- D1 What was chosen. Why: ...

## Errors

- `repo.url.unsupported` when ...

## Out of scope
```

Sections come in this order. **Required**: Intent, Rules, Acceptance. Optional but checked when present: Invariants (`I1`: must never happen), Decisions (`D1`: choice and why, so nobody undoes it), Errors (the first backticked token of each item is an English i18n key and must exist), Out of scope. There is no "open questions" section: a spec holds only what is decided.

### Writing rules

- A rule is one testable sentence: `When <trigger>, the system shall <observable result>` / `If <condition>, the system shall <refusal or fallback>`. Observable by a user or a caller (status code, text key, state, file), not by reading the code. No implementation detail ("uses a Map") unless it is the contract (a path, a key, a status code).
- An invariant says what never happens. It still needs a scenario that tries to break it.
- Each Acceptance item names the rules it covers in `( )` and the test codes that prove it in `[ ]` at the end. Every rule and invariant is covered by at least one item; every item names at least one test. One test may serve several items; one item may name several tests.
- No version of an engine, adapter or tool anywhere (AGENTS.md: version agnostic). Describe a limit by its behavior.
- A feature on provider data (GitHub payloads): a PROVIDER spec, tests fed with the real payload shape (recorded fixtures).
- Unknown or disputed behavior is not written into a rule and has no section: ask the user (grilling) while the spec is a draft, or leave it out and say so in the hand-over.

## Status

```
draft -> approved -> implemented -> deprecated
   \________\___________\____________\-> removed (a tombstone: code stays taken, reason kept, tests and refs gone)
```

| Status        | Means                                                    | The check enforces                                                                                            |
| ------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `draft`       | being written; `<fill: ...>` placeholders allowed        | structure only                                                                                                |
| `approved`    | the user agreed; tests may still be planned (test-first) | no placeholder; every rule/invariant covered; every acceptance item names a test; `tests:` equals those codes |
| `implemented` | code and tests exist                                     | all of the above, and every named test code is the title of a real test in the right kind of file             |
| `deprecated`  | still true today, going away                             | same as implemented                                                                                           |
| `removed`     | tombstone                                                | `reason:`; no refs, related or tests; nothing else refers to it                                               |

Move with `just spec status <code> <status>`: it refuses a transition the template does not allow and refuses `implemented` while the check fails (nothing is changed then).

## Test codes

`T-RW-<GO|WEB|DEV>-NNN` opens a test title: Go `t.Run("T-RW-GO-014 refuses an unknown host", ...)`, web `it('T-RW-WEB-004 shows the first slide', ...)`. GO = `*_test.go` under `backend/`, WEB = `*.test.ts(x)` under `frontend/src/`, DEV = `*.dev.spec.ts` under `.agents/skills/*/scripts/` (the tooling of the skills). `just spec next-test <KIND>` prints the next free code. A code is defined once; a test that carries a code must be named by a spec (an orphan code fails the check); tests without a code are fine. A code in a comment or in the middle of a string other than the title is only a mention.

## Flows

Every change of Repo Wrapped (AGENTS.md: analysis, grill, spec, plan, tests, code) takes one of three flows. They share one gate: **the spec changes first, the user validates it, only then tests and code.**

| Work     | Spec step                                                                                       | The user validates                                     |
| -------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Feature  | new spec (`just spec new`), or new rules in the spec of the capability it extends               | the spec: rules, invariants, acceptance                |
| Refactor | the specs `just spec impact` lists: `refs`, `related`, `Decisions` follow the code; no new rule | "no behavior change" + the spec diff                   |
| Bug      | add the rule/acceptance (and invariant) for the case that broke, even if the spec was silent    | the new rule: it is the intended behavior, not the bug |

Common steps (the flow-specific ones follow):

1. Read `specs/INDEX.md`, then `just spec show <code>` for the specs the change touches (`just spec impact <paths>` lists them from file paths).
2. Analysis and grilling as usual (`grilling` skill, question tool).
3. Spec step (table), with the **planned test codes** in it: `just spec next-test <GO|WEB|DEV>` for each new Acceptance item, named at the end of the item and in `tests:`. `approved` requires every item to name a test (it may not exist yet), so the codes come before the approval. An `implemented` spec that changes goes back with `just spec status <code> approved`, so the check stops asking for tests that no longer match.
4. **STOP.** Show the spec, planned tests included, to the user through the question tool (the full rules and acceptance, not a summary), and end your turn of work there: no test, no code, no `edit`/`write` outside `specs/`, no subagent, no enum or constant, until the user explicitly accepts the spec. A plan approved earlier ("go ahead", an approved plan that mentions the spec) is not the spec's approval: the spec as written must be accepted. The user may ask to refine it: change it, show it again, stop again; repeat until accepted. Only then `just spec status <code> approved` (a new spec: `draft` -> `approved`). No test, no code before it.
5. Tests (`rw-testing`): write each planned test with its code at the start of the title, run it red for the expected reason, implement, run it green.
6. `just spec status <code> implemented` (runs the check), `just spec index`, then `rw-verify`.

**Feature**: spec step = `just spec new <TYPE> "<title>"`, fill every `<fill: ...>`, `refs`, `related`; or edit the spec of the capability being extended. Full grilling in step 2.

**Refactor** (behavior identical; code moves, splits, renames, simplifies):

- Spec step: run `just spec impact` on the files you will touch. Update only what the new structure changes: `refs` (a moved or deleted file fails `ref-missing`), `related`, a `Decisions` item if a design choice changes. Rules, invariants and acceptance stay word for word: if one must change, it is a feature or a bug, switch flow.
- Validation = the user confirms "no behavior change" with the spec diff in front of them.
- Tests: the existing tagged tests must stay green and **unedited** (a refactor that needs a test body changed changed behavior). New tests only for an edge the refactor newly exposes, with a new code and acceptance item. Run them before and after.

**Bug** (code does not do what the user, the docs or the spec say):

- Analysis: find the cause; read the spec to decide which case it is. Spec wrong: fix the rule. Spec silent or too vague on the case: add the rule. Spec right and code wrong: still add the acceptance item (and an invariant if it must never happen) for the exact case that broke, so it is named and tested from now on.
- Validation = the user confirms the new or corrected rule is the intended behavior, not the bug.
- Tests: the regression test comes first with its code and fails for the bug's reason (not for a typo or a missing import); then the fix at the root cause, then green. No fix without that red test.

**Update**: a behavior change of an existing capability is a feature flow on its spec. A rule removed means its acceptance items and tests go too (delete the tests; keep no dead codes).

**Remove a capability**: `just spec remove <code> --reason "..." [--replaced-by <code>]`, delete the tests it prints, fix every `related` that still names it (the check lists them), `just spec index`.

**Spec an existing area**: skill `rw-spec-retro`.

## Commands

| `just spec ...`                                     | Does                                                                                                                                                                                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `check`                                             | validates everything; exit 1 with `file:line rule message` per problem (part of `just verify`)                                                                                                                                             |
| `index [--check]`                                   | regenerates `specs/INDEX.md` and `specs/TESTS.md` (100% generated, never edit them); `--check` exits 1 unless both files are exactly what the specs generate (`check` runs the same comparison)                                            |
| `audit [--all] [--strict]`                          | what the specs do not cover yet (code files, docs, untagged test files, by folder), specs that may be stale (a `ref` changed in git after the spec), specs with too many rules, specs still planning tests; `--strict` exits 1 on warnings |
| `new <TYPE> "<title>"`                              | next spec of a type, as a draft                                                                                                                                                                                                            |
| `next-test <GO\|WEB\|DEV>`                        | next free test code                                                                                                                                                                                                                        |
| `show <code>`                                       | the spec in full + one line per related spec                                                                                                                                                                                               |
| `impact [path...]`                                  | specs whose `refs` cover the paths (default: files changed in git)                                                                                                                                                                         |
| `status <code> <status>`                            | lifecycle move, checked                                                                                                                                                                                                                    |
| `remove <code> --reason ... [--replaced-by <code>]` | tombstone; prints the tests to delete                                                                                                                                                                                                      |

## Check errors

| Rule                                                                   | Fix                                                                                                                                                  |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontmatter`, `code-format`, `type-mismatch`, `file-name`, `file-dir` | the header must match the template and the file name/folder the code                                                                                 |
| `section-missing/-unknown/-order/-empty`                               | the section list and order above                                                                                                                     |
| `item-format`, `item-duplicate`                                        | `- R1 text`, `- A1 (R1, I1) text [T-...]`, ids unique                                                                                                |
| `uncovered`                                                            | a rule or invariant no Acceptance item covers, or an item covering an unknown id                                                                     |
| `no-test`, `tests-mismatch`                                            | every Acceptance item names a test; `tests:` equals the set of those codes                                                                           |
| `test-missing`                                                         | an `implemented` spec names a code no test title starts with                                                                                         |
| `test-skipped`                                                         | an `implemented` spec names a test that is `skip`/`todo`/`fixme`, alone or in a `describe.skip` group: unskip it or move the spec back to `approved` |
| `test-duplicate`, `test-kind`, `test-orphan`, `test-code-format`       | a code is defined once, in the right kind of file, and named by a spec                                                                               |
| `ref-missing`, `refs-empty`, `related-missing`, `related-removed`      | paths and spec codes must exist; no live spec relates to a removed one                                                                               |
| `i18n-key`                                                             | an Errors key must exist in the English messages (`frontend/src/shared/i18n/en.ts`) or be a Go error code constant (see the template)                                                                                               |
| `placeholder`                                                          | no `<fill: ...>` outside drafts                                                                                                                      |
| `tombstone`                                                            | removed spec: reason, and nothing else                                                                                                               |
| `stale-index`                                                          | `just spec index`                                                                                                                                    |

## Never

- Change behavior without changing its spec in the same change; mark a spec `implemented` on a guess.
- Reuse a spec or test code, hand-edit `specs/INDEX.md` or `specs/TESTS.md`, or add a type, status or section anywhere but the template.
- Put a test code in a title without a spec naming it, or name a test that does not exist in an `implemented` spec.
