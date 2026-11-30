#!/usr/bin/env bash
# Checks the draft specs of a delegation plan (<plan>/specs/<type>/S-RW-*.md) with the real spec checker, as if they
# were `approved` (full coverage: every rule covered, every acceptance item names a test). The drafts are copied into
# specs/ for the check and always removed after; a code that already exists in specs/ is refused (it is taken: renumber).
# Usage: bash .agents/skills/rw-delegation-plan/scripts/check-plan-specs.sh plans/<feature>
set -euo pipefail
plan="${1:?usage: check-plan-specs.sh plans/<feature>}"
src="$plan/specs"
[ -d "$src" ] || { echo "no $src folder"; exit 2; }
root="$(git rev-parse --show-toplevel)"
cd "$root"
copied=()
cleanup() { for f in "${copied[@]}"; do rm -f "specs/$f"; done; copied=(); }
# Also called explicitly before each exit: some shells (embedded runners) skip EXIT traps.
trap cleanup EXIT INT TERM
while IFS= read -r f; do
	rel="${f#"$src"/}"
	if [ -e "specs/$rel" ]; then cleanup; echo "taken: specs/$rel exists, renumber the draft"; exit 1; fi
	sed 's/^status: draft$/status: approved/' "$f" > "specs/$rel"
	copied+=("$rel")
done < <(find "$src" -name 'S-RW-*.md' | sort)
echo "checking ${#copied[@]} draft specs as approved"
# stale-index is expected: the drafts are not in INDEX.md yet.
out="$(just spec check 2>&1 || true)"
cleanup
problems="$(printf '%s\n' "$out" | grep -E '^specs/' | grep -v 'stale-index' || true)"
# The checker always ends with `spec check: ok` or `spec check: N problems`; anything else is a crash, never a PASS.
if ! printf '%s\n' "$out" | grep -qE '^spec check: (ok|[0-9]+ problems?)'; then printf '%s\n' "$out"; echo "FAIL (checker did not finish)"; exit 1; fi
if [ -n "$problems" ]; then printf '%s\n' "$problems"; echo "FAIL"; exit 1; fi
echo "PASS"
