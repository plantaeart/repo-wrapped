---
code: S-RW-PROVIDER-001
title: "A registry resolves a repo URL to the one provider that claims it"
type: PROVIDER
status: implemented
summary: "ProviderRegistry sanity-checks the URL, asks each provider parser to claim it and returns the provider and the reference."
refs:
  - AGENTS.md
related:
  - S-RW-DOMAIN-001
  - S-RW-DOMAIN-002
tests:
  - T-RW-GO-025
  - T-RW-GO-026
  - T-RW-GO-027
  - T-RW-GO-028
  - T-RW-GO-029
  - T-RW-GO-030
---

## Intent

Adding GitLab later must mean one new adapter and no other change. The `app.ProviderRegistry` is the only place that knows the set of providers: it turns raw text into `(RepoProvider, RepoRef)` through the `RepoURLParser` each provider exposes.

## Rules

- R1 When a URL is claimed by exactly one parser, the registry shall return that provider and the reference the parser built.
- R2 When the URL has no scheme (`github.com/o/r`), the registry shall resolve it as if it started with `https://`.
- R3 If no parser claims the URL, the registry shall return `ErrUnsupportedURL`.
- R4 If the text is empty, longer than 2048 characters, holds whitespace or control characters, has no host or a host without a dot, or carries user information (`user:pass@`), the registry shall return `ErrInvalidURL` without calling any parser.
- R5 If two parsers claim the same URL, the registry shall return an error naming both providers.

## Invariants

- I1 A registry cannot be built with two providers of the same `Provider` value.

## Acceptance

- A1 (R1) Given two fake providers and a URL of the first, When the registry resolves it, Then it returns the first provider and its reference. [T-RW-GO-025]
- A2 (R2) Given `github.com/o/r`, When it is resolved, Then the result equals the one of `https://github.com/o/r`. [T-RW-GO-026]
- A3 (R3) Given `https://example.com/o/r`, When it is resolved, Then it fails with `ErrUnsupportedURL`. [T-RW-GO-027]
- A4 (R4) Given each of those inputs (including `hello` and `a b`), When it is resolved, Then it fails with `ErrInvalidURL` and no parser was called. [T-RW-GO-028]
- A5 (R5) Given two fake parsers that both claim `https://x.test/o/r`, When it is resolved, Then it fails naming both. [T-RW-GO-029]
- A6 (I1) Given two providers reporting `github`, When the registry is built, Then construction fails. [T-RW-GO-030]

## Out of scope

- The GitHub URL forms: S-RW-PROVIDER-002.
