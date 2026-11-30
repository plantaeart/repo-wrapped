#!/usr/bin/env bash
# Deterministic quality gate. Runs the steps that exist (backend/, frontend/), raw output, stops at the first failure,
# then prints PASS/FAIL per step. Usage: verify.sh
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." || exit 1

names=()
results=()

run() {
  local name=$1
  shift
  echo "=== $name: $*"
  if "$@"; then results+=("PASS"); else results+=("FAIL"); fi
  names+=("$name")
  [ "${results[-1]}" = PASS ]
}

summary() {
  echo
  for i in "${!names[@]}"; do printf '%-14s %s\n' "${names[$i]}" "${results[$i]}"; done
}

steps() {
  run spec just spec check || return 1
  run dev-test just test-dev || return 1
  if [ -d backend ]; then
    run go-lint just lint-go || return 1
    run go-test just test-go || return 1
  fi
  if [ -d frontend ]; then
    run web-lint just lint-web || return 1
    run web-typecheck just typecheck-web || return 1
    run web-test just test-web || return 1
  fi
}

if steps; then summary; echo "verify: PASS"; else summary; echo "verify: FAIL"; exit 1; fi
