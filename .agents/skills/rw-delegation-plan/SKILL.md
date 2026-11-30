---
name: rw-delegation-plan
description: Use when the user asks to delegate a feature to another agent, or to prepare/plan a feature "for another agent". Analysis + grilling, an approved plan, then a complete plans/<feature>/ folder (analysis, decisions, phased plan, draft specs with reserved codes, list of specs to update) that any agent can implement without the conversation.
---

# Delegation plan

The output is a folder an implementing agent can work from **alone**: it never saw the conversation. Everything it needs (what exists, what was decided and why, what to build in which order, the specs with their tests) is in `plans/<feature>/`. You write no product code, no test, nothing under `src/`, `bin/`, `specs/` or `tests/`.

Reference: copy the depth and structure of the templates in `templates/`.

## Flow (in order; every gate is a stop)

1. **Context.** `just context` (or `bash .agents/skills/app-context/scripts/app-context.sh`). Read `specs/INDEX.md`, then `just spec show <code>` for every spec the feature touches (search INDEX for its nouns). Read `docs/` concept files it names (`docs/chats-and-crepos.md` before any CRepo/Space work).
2. **Facts.** For each area you do not know, spawn read-only `scout` agents in one batch: they return file paths, symbols, line ranges, spec codes, data shapes, existing patterns, and what does _not_ exist. While they run, read the specs yourself. Facts are your job; never ask the user a fact.
3. **Grill** (`grilling` skill) through the `ask` tool, in rounds: each round asks the whole frontier (decisions whose prerequisites are settled), 2-5 options each, recommended first and preselected, context (what exists today) at the top of the form. Always include in round 1: plan layout (one folder phased vs several), where the draft specs live (default: `plans/<feature>/specs/`), the skill/folder name if the user wants one. Continue until no branch is open. Record the user's own words when they answer in "Other".
4. **Plan approval.** Show through `ask`: the folder's file list, the phases with their new spec codes and titles, the existing specs to update, and the decisions you derived yourself (each vetoable). **STOP until approved.** Changes requested: revise, ask again.
5. **Write the folder** (templates in `templates/`; fill every section, no `<fill>` left):
   - `README.md`: status, goal, glossary, reading order, "How to start" for the implementer (AGENTS.md gates, renumbering, phase loop), new specs table, planned test-code ranges, the check command.
   - `01-analysis.md`: what and why; what exists today with exact paths, symbols, approximate lines, spec codes (scout facts, verified where you cite a line); patterns to reuse (table: need → existing file); risks.
   - `02-decisions.md`: every grill question with the answer ("Owner: ..."), then derived decisions `D-n` with their Why.
   - `03-plan.md`: conventions once; per phase: specs, spec updates, tests first (code → test file; existing test files when they exist, new ones marked new), numbered steps naming files/symbols/enums/constants/i18n/docs/CHANGELOG, a smoke test the owner runs in the local dev stack; appendix for any model text or data the specs need (built-in texts, lists).
   - `04-spec-updates.md`: table phase | spec | change | new tests; then the docs to update.
   - `specs/S-RW-<TYPE>-NNN.md` (flat, no type folders; they get their `specs/<type dir>/` when moved to the repo): one per capability, `status: draft`, the full shape of `specs/spec-template.yaml` (Intent, Rules, Invariants, Acceptance, Decisions, Out of scope; no Errors section unless the error keys already exist in the code).
6. **Self-check** (below), then **hand-over**: what was written, the check result, open risks. No commit (AGENTS.md).

## Codes

- Spec codes: next free per type (`ls specs/<dir>/ | sort | tail -1`, +1), in the order of the phases. Test codes: `just spec next-test GO|WEB|DEV`, then consecutive per kind across all specs, in phase order. Updates of existing specs that need new tests take codes after the new specs' ones.
- One test code is defined once and lives in one test file; several specs may name the same code.
- Write in the README that the codes are reserved, not owned, and the date they were free.
- A spec names only tests written in its own phase or an earlier one: a test of a later phase blocks `just spec status <code> implemented` at its phase's gate (`test-missing`).

## Writing the specs

Follow skill `rw-spec` ("Writing rules") strictly: one capability per spec (3-10 rules); `R` = `When/If ..., the system shall ...`, observable; every rule and invariant covered by an Acceptance item naming its rules in `( )` and tests in `[ ]`; `tests:` equals the codes named; title ≤ 80 chars, summary ≤ 140; `refs` only paths that exist today (new files go in the plan, not in `refs`); `related` only live spec codes or the plan's new ones; no tool or adapter version anywhere. Provider-data features: a PROVIDER spec, tests fed with recorded payloads. Name new enums/constants in the rules only when they are the contract.

## Self-check (all must hold before the hand-over)

- [ ] `bash .agents/skills/rw-delegation-plan/scripts/check-plan-specs.sh plans/<feature>` prints PASS (checks the drafts as `approved` with the real checker, then removes the copies).
- [ ] Every grill answer is in `02-decisions.md`, and every decision shows up in a spec rule, a Decision or Out of scope.
- [ ] Every spec of `04-spec-updates.md` exists (`just spec show <code>`), and each change says which rule and why.
- [ ] No spec of phase N names a test that the plan writes in a later phase.
- [ ] Every test code is in one spec's Acceptance and one row of `03-plan.md` "Tests first", none twice in different files, none already used (`grep -rn <code> src bin tests`).
- [ ] Every path cited in the analysis and plan exists, or is marked "(new)".
- [ ] No contradiction between README, decisions, plan and specs (names, folders, limits, spellings).
- [ ] Nothing outside `plans/<feature>/` changed (and this skill, if you improved it).

## Never

- Write product code, tests or files in `specs/` (the implementer moves all drafts there at once, still `draft`, so every `related` code exists; then accepts and implements them phase by phase).
- Leave a decision for the implementer to guess: either decided (in a spec) or explicitly out of scope.
- Copy the conversation; write what was decided.

## In this repository

A plan is `plans/` itself, not `plans/<feature>/`: `README.md`, `STATUS.md` (the status table, managed by `just plan`, rules S-RW-DEV-006), `analysis.md`, `decisions.md`, `spec-updates.md`, `appendix.md`, and **one folder per step** `plans/NN-<step>/` holding `plan.md` and `specs/` (that step's draft specs). Wherever this skill says `01-analysis.md`, `02-decisions.md`, `03-plan.md`, `04-spec-updates.md`, read those names; per-step content goes in the step folder. The self-check always runs on all steps together: `bash .agents/skills/rw-delegation-plan/scripts/check-plan-specs.sh`.

The status table is managed by `just plan` (`.agents/skills/rw-delegation-plan/scripts/plan.ts`, spec S-RW-DEV-006): `just plan next` to pick the step, `start`, `review`, `done --commit <sha>`, `check`. Agents never edit the table by hand.
