---
code: S-RW-PROVIDER-002
title: "The GitHub parser recognises GitHub repo URLs in their usual forms"
type: PROVIDER
status: implemented
summary: "github.com URLs with .git, www, http, trailing slash, sub-paths and any host case give owner and name; other hosts are not claimed."
refs:
  - backend/internal/adapter/github/url_parser.go
  - docs/architecture.md
related:
  - S-RW-PROVIDER-001
  - S-RW-DOMAIN-001
tests:
  - T-RW-GO-031
  - T-RW-GO-032
  - T-RW-GO-033
  - T-RW-GO-034
  - T-RW-GO-035
---

## Intent

People paste whatever the browser shows. The GitHub URL parser accepts the usual forms, extracts owner and name, and stays silent on everything else so another provider can claim it.

## Rules

- R1 When the URL is `https://github.com/<owner>/<name>`, the parser shall claim it and return that owner and name.
- R2 When the URL has `www.`, `http`, a `.git` suffix, a trailing slash or an upper-case host, the parser shall return the same reference.
- R3 When the URL continues with a path (`/tree/main`, `/pull/3`, `/issues`), the parser shall ignore the rest.
- R4 If the host is not github.com or www.github.com, the parser shall not claim the URL.
- R5 If the host is GitHub but the owner or the name is missing or invalid, the parser shall claim the URL and return `ErrInvalidURL`.

## Acceptance

- A1 (R1) Given `https://github.com/NixOS/nixpkgs`, When parsed, Then it is claimed with owner `NixOS` and name `nixpkgs`. [T-RW-GO-031]
- A2 (R2) Given those variants of one repository, When each is parsed, Then all return the same owner and name. [T-RW-GO-032]
- A3 (R3) Given `https://github.com/o/r/pull/3`, When parsed, Then the reference is `o/r`. [T-RW-GO-033]
- A4 (R4) Given `https://gitlab.com/o/r` and `https://github.com.evil.test/o/r`, When parsed, Then neither is claimed. [T-RW-GO-034]
- A5 (R5) Given `https://github.com/o` and `https://github.com/o/bad name`, When parsed, Then both are claimed and fail with `ErrInvalidURL`. [T-RW-GO-035]

## Decisions

- D1 The host is matched exactly (after lower-casing) against github.com and www.github.com, so lookalike hosts are never claimed. Why: a suffix match would claim github.com.evil.test.

## Out of scope

- GitHub Enterprise hosts.
