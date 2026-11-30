---
code: S-RW-DOMAIN-001
title: "A repo reference is validated and has a stable key"
type: DOMAIN
status: implemented
summary: "RepoRef holds provider, owner and name; invalid parts are refused and Key() gives one lowercase identity used by caches and jobs."
refs:
  - AGENTS.md
related: []
tests:
  - T-RW-GO-018
  - T-RW-GO-019
  - T-RW-GO-020
---

## Intent

Every later piece (registry, adapters, cache, jobs) speaks in `RepoRef`. Building one validates its parts once, so nothing downstream re-checks them.

## Rules

- R1 When a reference is built from a known provider, an owner and a name made of letters, digits, `.`, `_` and `-`, the system shall return it unchanged.
- R2 If the owner or the name is empty, longer than the limit, is `.` or `..`, or holds another character, the system shall refuse it with `ErrInvalidRepoRef`.
- R3 When two references differ only by letter case, the system shall give both the same `Key()`, lowercase, in the form `provider/owner/name`.

## Acceptance

- A1 (R1) Given provider github, owner `NixOS`, name `nixpkgs`, When the reference is built, Then it is returned with the same owner and name. [T-RW-GO-018]
- A2 (R2) Given an empty name, a 101 character owner, the owner `a/b` and the name `..`, When each is built, Then each fails with `ErrInvalidRepoRef`. [T-RW-GO-019]
- A3 (R3) Given `NixOS/Nixpkgs` and `nixos/nixpkgs` on github, When `Key()` is read, Then both are `github/nixos/nixpkgs`. [T-RW-GO-020]

## Out of scope

- Whether the repository exists: a provider concern.
