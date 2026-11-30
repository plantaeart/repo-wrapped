---
name: rw-commit
description: Use ONLY when the user asks for a commit message, a commit or to ship the change; never on your own when work is done (finish with a hand-over). Reads all current changes, writes one Conventional Commits line, gets the commit/push command from the script, and asks whether to run it or hand it over to copy.
---

# One-line commit message

## 1. Read the whole change

Read everything, not just the staged part: the message describes what the next commit will contain.

```bash
git status --short          # staged (left column) vs unstaged (right), ?? = untracked
git diff HEAD --stat
git diff HEAD               # skip lockfile hunks
git log --oneline -10       # house style
```

Read untracked files in full: `git diff` does not show them.

## 2. Find the one idea

Group by why, not by file. Docs, tests, lockfiles and config that follow from the main change are part of it.

## 3. Write the line

`<type>(<scope>): <verb> <subject>`: Conventional Commits, imperative, lowercase after the colon, one line, no body, no trailing period, 72 characters or less.

| Type | When |
| ---- | ---- |
| `feat` | new capability |
| `fix` | bug fix |
| `chore` | tooling, dependencies, config, scripts |
| `docs` | docs or skills only |
| `refactor` | same behavior, different code |
| `test` | tests only |

Scope = the area (`api`, `web`, `repo`, `specs`, `github`, `analysis`). Name the concrete thing; never `update files` / `improvements` / `misc`. No file lists, no ticket refs, no emoji, no vague verbs.

## 4. Ship it: one question per step

Never type a git/gh command by hand: every command comes from `scripts/ship.sh` (it quotes safely and validates the message). It prints, never runs. Every question goes through the `ask` tool and shows its inputs (message, branch, the exact printed command). Never run anything without an answer.

```bash
S=.agents/skills/rw-commit/scripts/ship.sh
bash $S info "<message>"
```

**Q1. How to ship?** Options, recommended first: `Commit on <current branch>`, `Branch + PR`, `I copy the message only` (stop).

**Commit on the current branch**: `bash $S commit "<message>"`, show the printed line. **Q: run it or copy it?** (`I copy it myself`, `Run it for me`). Then **Q: push?** with `bash $S push` (same two answers).

**Branch + PR**: `bash $S suggest-branch "<message>"` (the user may type another), `bash $S branch <name> "<message>"` (run or copy). Then write the PR body (`## What`, `## What was made`: 3-6 bullets) to a temp file, show title and body in full, `bash $S pr <branch> "<title>" <body-file> [--draft]` (run or copy; it is the only step that pushes).

Run it for me = run exactly the printed line, then show `git log -1 --oneline`. Never edit a printed line.
