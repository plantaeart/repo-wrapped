---
code: S-RW-UI-017
title: "The contributor badge shows a profile picture next to a name"
type: UI
status: implemented
summary: "One component shows a person as a round picture and a name, falling back to initials when there is no picture or it fails to load."
refs:
  - frontend/src/shared/ui/ContributorBadge.tsx
  - frontend/src/shared/format/avatarUrl.ts
related:
  - S-RW-UI-005
  - S-RW-UI-002
tests:
  - T-RW-WEB-128
  - T-RW-WEB-129
  - T-RW-WEB-130
---

## Intent

Every place that names a person (the intro, the biggest commit, the outro, the podium text) shows them the same way.

## Rules

- R1 When a badge renders with a name and a picture address, it shall show the picture, hidden from assistive technology, next to the name, and the name shall be its readable text.
- R2 If no picture address is given, the badge shall show the initials of the name on a round colored disc instead of the picture.
- R3 If the picture fails to load, the badge shall switch to the initials disc.

## Acceptance

- A1 (R1) Given a name and an address, When rendered, Then the name is readable and an image with an empty alternative text exists. [T-RW-WEB-128]
- A2 (R2) Given a name and no address, When rendered, Then no image exists and the initials show. [T-RW-WEB-129]
- A3 (R3) Given an address, When the image reports an error, Then the image is gone and the initials show. [T-RW-WEB-130]

## Decisions

- D1 The picture address of a person is built from the repository origin and the login (`{origin}/{login}.png`) by one function, `avatarUrl`; a person without a login has no address.

## Out of scope

- Picture caching and resizing: the browser handles it.
