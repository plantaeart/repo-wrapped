---
code: S-RW-DEV-006
title: A status table tracks every plan step and just plan updates it
summary: plans/STATUS.md lists every step; just plan moves a step along todo, in-progress, review, done, and checks it against folders and specs.
refs:
  - .agents/skills/rw-delegation-plan/scripts/plan.ts
  - justfile
related:
  - S-RW-DEV-001
tests:
  - T-RW-DEV-013
  - T-RW-DEV-014
  - T-RW-DEV-015
  - T-RW-DEV-016
  - T-RW-DEV-017
  - T-RW-DEV-018
type: DEV
status: implemented
---

## Intent

The plan has many steps, each with its own folder in `plans/`. One table, `plans/STATUS.md`, is the only place that says where each step stands, so any agent can pick up the work. Agents never edit the table by hand: `just plan` moves a step along `todo`, `in-progress`, `review`, `done` and refuses a move that skips a gate.

## Rules

- R1 When `just plan status` runs, the system shall print every step of the table with its folder, needs, status, specs, commit and date, and shall keep the rest of `STATUS.md` untouched when it rewrites the table.
- R2 When `just plan start <step>` runs on a `todo` step whose needed steps are all `done`, the system shall set it `in-progress` and stamp the date; otherwise it shall refuse and name the unfinished steps.
- R3 When `just plan review <step>` runs on an `in-progress` step, the system shall set it `review`; `just plan reopen <step>` shall set a `review` step back to `in-progress`; every other move shall be refused.
- R4 When `just plan done <step> --commit <sha>` runs on a `review` step and the commit exists in git, the system shall set it `done` with that commit; without a commit, with an unknown commit, or on another status it shall refuse.
- R5 When `just plan check` runs, the system shall report a missing step folder or `plan.md`, a started step whose needs are not done, a `done` step without an existing commit, a spec found neither in `specs/` nor as a draft, a `done` step whose spec is not `implemented` in `specs/`, and a commit on a step that is not `done`, and exit 1; otherwise exit 0.
- R6 When `just plan next` runs, the system shall print the step in progress or in review, else the first `todo` step whose needs are done, with its plan file.

## Acceptance

- A1 (R1) Given rows of three steps and a `STATUS.md` with text around the table, When the table is rendered, written back and parsed, Then the rows are equal and the surrounding text is unchanged. [T-RW-DEV-013]
- A2 (R2) Given step 2 `todo` after a done step 1, and step 3 needing the unfinished step 2, When each is started, Then step 2 becomes `in-progress` and step 3 is refused naming step 2. [T-RW-DEV-014]
- A3 (R3) Given an `in-progress` step, When it is reviewed and reopened, Then it moves to `review` and back; a `todo` step cannot be reviewed. [T-RW-DEV-015]
- A4 (R4) Given a `review` step, When it is marked done with an existing commit, no commit, and an unknown commit, Then only the first succeeds. [T-RW-DEV-016]
- A5 (R5) Given a consistent plan and plans with a missing folder, a missing spec, a draft spec on a done step and a stray commit, When checked, Then the first has no problem and each of the others is reported. [T-RW-DEV-017]
- A6 (R6) Given rows with a step in review, and rows with only todo steps, When `next` runs, Then it returns the step in review and the first todo with its needs done. [T-RW-DEV-018]

## Out of scope

- Moving drafts into `specs/` and the spec lifecycle: S-RW-DEV-001.
