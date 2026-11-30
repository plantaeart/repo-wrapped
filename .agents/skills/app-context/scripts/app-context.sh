#!/usr/bin/env bash
# Print the project map an agent needs before working: toolchain, specs, skills, layout, recipes.
# Usage: app-context.sh
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../../.."

echo "## environment"
for t in go golangci-lint gopls bun node oxlint just direnv nix; do
  printf '%-14s %s\n' "$t" "$(command -v "$t" || echo MISSING)"
done
[ -d .git ] && echo "git            repo ($(git branch --show-current 2>/dev/null))" || echo "git            not a repository"

echo; echo "## specs (specs/INDEX.md: what the app guarantees; read it, then \`just spec show <code>\`)"
if [ -f specs/INDEX.md ]; then awk '/^## Summary/{p=1} p&&/^## /&&!/^## Summary/{exit} p' specs/INDEX.md; else echo "no specs/INDEX.md yet (just spec index)"; fi

echo; echo "## agent skills (.agents/skills)"
for f in .agents/skills/*/SKILL.md; do
  printf '%-18s %s\n' "$(basename "$(dirname "$f")")" "$(sed -n 's/^description: //p' "$f" | head -1 | cut -c1-100)"
done

echo; echo "## layout"
for d in backend frontend; do [ -d "$d" ] && find "$d" -maxdepth 3 -type d -not -path '*/node_modules*' -not -path '*/.git*' | sort; done || true

echo; echo "## recipes"; just --list --unsorted 2>/dev/null || true
echo; echo "## plans (local, gitignored)"; ls plans 2>/dev/null || echo "none"

echo; echo "## WORKFLOW (BEHAVIOR.md): reference check -> analysis -> plan (STOP for validation) -> implement -> validate (raw output) -> rebuild -> manual test handoff -> one-line commit message"
echo "A behavior change writes its spec first and STOPs until the user accepts it: no test or code before."
