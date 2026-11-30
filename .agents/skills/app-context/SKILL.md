---
name: app-context
description: Use FIRST in any session or before any task in this repo. Prints the project map (toolchain, specs, skills, layout, recipes) so nothing is guessed, then points to the skill for the task.
---

# App context

Run `just context` (or `bash .agents/skills/app-context/scripts/app-context.sh`). Read the output before planning. `AGENTS.md` has the rules; this has the current state.

| Task | Skill |
| ---- | ----- |
| Vague or open-ended request | `grilling` / `grill-me` |
| What the app does, before changing it; spec codes, test codes | `specs/INDEX.md` then `rw-spec` (`rw-spec-retro` for an unspecified area) |
| Go backend or React frontend structure, layering, naming | `rw-architecture` |
| Writing or fixing tests | `rw-testing` |
| Before handing over | `rw-verify` |
| Commit message for the current changes | `rw-commit` |
| A feature to plan for another agent | `rw-delegation-plan` |

Behavior changes follow: analysis -> grill -> spec (`rw-spec`) -> plan -> tests -> code.
