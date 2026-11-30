---
code: S-RW-ANALYSIS-001
title: "Highlights come from strategies run by a registry, with the partial flag"
type: ANALYSIS
status: implemented
summary: "The registry runs every Highlight strategy in a fixed order, skips those without enough data, reports progress and flags partial data."
refs:
  - AGENTS.md
  - backend/internal/analysis
related:
  - S-RW-DOMAIN-002
tests:
  - T-RW-GO-058
  - T-RW-GO-059
  - T-RW-GO-060
  - T-RW-GO-061
  - T-RW-GO-062
  - T-RW-GO-063
  - T-RW-GO-064
---

## Intent

A highlight is a strategy: one type per file, same interface. The registry runs them in `HighlightKind` order against the same input and assembles the `Wrapped`. Adding a highlight is adding one file and one registry line.

## Rules

- R1 When the registry runs, it shall return the highlights of the strategies that produced data, in `HighlightKind` declaration order.
- R2 When a strategy reports it has not enough data, the registry shall leave its highlight out and continue.
- R3 If a strategy fails with another error, the registry shall stop and return that error wrapped with the strategy kind.
- R4 When the commit or pull request history was truncated, the registry shall set `Partial` on the `Wrapped`.
- R5 When a strategy finishes, the registry shall call the progress callback with the kind it completed.
- R6 If no strategy produced a highlight, the registry shall return `ErrNotEnoughData`.
- R7 When `HighlightKind` is parsed or decoded, the system shall apply the strict enum rule of S-RW-DOMAIN-002.

## Acceptance

- A1 (R1) Given three fake strategies registered out of order, When run, Then the highlights come back in kind order. [T-RW-GO-058]
- A2 (R2) Given a strategy returning `ErrNotEnoughData`, When run, Then its kind is absent and the others are present. [T-RW-GO-059]
- A3 (R3) Given a failing strategy, When run, Then the error names its kind and no `Wrapped` is returned. [T-RW-GO-060]
- A4 (R4) Given input with `Truncated` commits, When run, Then `Partial` is true; with complete data it is false. [T-RW-GO-061]
- A5 (R5) Given two strategies and a callback, When run, Then the callback receives both kinds in order. [T-RW-GO-062]
- A6 (R6) Given an input with no commits and no pull requests, When run, Then the error is `ErrNotEnoughData`. [T-RW-GO-063]
- A7 (R7) Given `busiest_day` and `unknown`, When parsed, Then the first succeeds and the second fails with `ErrUnknownHighlightKind`. [T-RW-GO-064]

## Out of scope

- What the frontend does with kinds it does not know: S-RW-UI-002.
