---
code: S-RW-UI-016
title: "Each wrapped slide scene derives its geometry from its highlight"
type: UI
status: implemented
summary: "Each slide kind has its own scene; its shapes and labels come from pure functions of the highlight data, so the picture matches the numbers."
refs:
  - frontend/src/features/wrapped/scenes/buildPodium.ts
  - frontend/src/features/wrapped/scenes/buildMonthGrid.ts
  - frontend/src/features/wrapped/scenes/buildDecodeFrame.ts
  - frontend/src/features/wrapped/scenes/shockwaveAt.ts
  - frontend/src/features/wrapped/scenes/igniteLevel.ts
related:
  - S-RW-UI-015
  - S-RW-UI-014
  - S-RW-UI-003
  - S-RW-UI-004
tests:
  - T-RW-WEB-116
  - T-RW-WEB-117
  - T-RW-WEB-118
  - T-RW-WEB-119
  - T-RW-WEB-120
  - T-RW-WEB-121
  - T-RW-WEB-122
  - T-RW-WEB-123
  - T-RW-WEB-124
  - T-RW-WEB-125
  - T-RW-WEB-126
  - T-RW-WEB-127
  - T-RW-WEB-138
  - T-RW-WEB-140
  - T-RW-WEB-141
  - T-RW-WEB-144
  - T-RW-WEB-145
  - T-RW-WEB-146
  - T-RW-WEB-240
  - T-RW-WEB-241
  - T-RW-WEB-242
  - T-RW-WEB-243
---

## Intent

A scene is the picture of a slide. It never invents data: the shapes and labels are computed from the highlight, with a fixed seed for anything random.

## Rules

- R1 When the intro scene is built, particles shall start scattered and every particle's target shall lie on one ring around the center.
- R2 When the overview scene is built, the green and red drops shall be in the ratio of additions to deletions, within one drop, and never more than the drop limit.
- R3 When the outro scene is built, each burst shall hold sparks at equal angles, and the same seed shall give the same bursts.
- R4 When the top contributors scene is built, the first-ranked column shall be the tallest and shall stand in the middle, with the second to its left and the third to its right, and each column shall carry its contributor's name, login and commits.
- R5 When the busiest day scene is built, the grid shall be the real month of that date: one cell per day of the month, the first cell on the weekday that day falls on, and exactly one cell selected, the busiest date.
- R6 When the longest streak scene is built, the flame height shall never decrease as the streak grows and shall stay between its minimum and maximum.
- R7 When the activity clock scene is built, there shall be one radial bar and one numeral per hour at equal angles, each bar as long as its share of the busiest hour, and the peak hour shall be flagged; the quarter hours shall be marked as major numerals.
- R8 When the biggest commit scene is built, the debris count shall grow with the lines changed up to a limit and the same seed shall give the same debris; the added and removed numbers shall be ejected as two flying figures, the added one to the right and the removed one to the left.
- R9 When the pull requests scene is built, the warp streaks shall radiate at distinct angles, and the same seed shall give the same streaks.
- R10 When the languages scene is built, each blob's area shall be proportional to its language percent, except that a share too small to see is lifted to a minimum radius (never above a larger share's blob, order kept), and each smaller blob shall sit outside the biggest one so it stays distinct.
- R11 When the pull requests speed profile is read over time, it shall never increase, shall start at full speed and shall end at the resting speed.
- R12 When a scene builds a background field (embers, stars, dust), the particles shall be spread over depth layers, nearer layers larger and faster, and the same seed shall give the same field.
- R13 When the pull requests scene builds its stream of minute counters, the figures shall strictly increase up to the median time in minutes, never exceed it, end on it, and the same seed shall give the same stream.
- R14 When the intro name is decoded at a progress between 0 and 1, the letters already locked shall be the name's own letters in order, every other letter shall be a scrambled glyph, the length and the separator shall never change, and at progress 1 the whole name shall be locked.
- R15 When the busiest day shockwave is read over one loop period, its opacity shall be 0 at the start and at the end of the period and rise and fall smoothly in between, so that the repeating wave shows no jump.
- R16 When the busiest day ignite level is read from 0 to 1 over time, it shall never decrease and shall start and end with no sudden change (eased at both ends).

## Acceptance

- A1 (R1) Given a size and a seed, When the particles are built, Then each target is at the ring radius from the center and no start equals its target. [T-RW-WEB-116]
- A2 (R2) Given 300 additions and 100 deletions, When the rain is built, Then green is three times red within one drop and the total is within the limit. [T-RW-WEB-117]
- A3 (R3) Given a seed, When the fireworks are built twice, Then both are equal and a burst's sparks are at equal angles. [T-RW-WEB-118]
- A4 (R4) Given three contributors, When the podium is built, Then the rank one column is tallest and centered, rank two is left, rank three is right, and each column has its name, login and commits. [T-RW-WEB-119]
- A5 (R5) Given 28 September 2026, When the month grid is built, Then it has 30 days, day 1 is on a Tuesday, and only the 28th is selected. [T-RW-WEB-120]
- A6 (R6) Given growing streaks, When the flame height is computed, Then it never decreases and stays within its bounds. [T-RW-WEB-121]
- A7 (R7) Given 24 hourly counts and a peak, When the bars are built, Then there are 24 at equal angles, lengths are proportional to the counts and only the peak hour is flagged. [T-RW-WEB-122]
- A8 (R7) Given a peak hour, When the numerals are built, Then there are 24 at equal angles, the hours 0, 6, 12 and 18 are major and only the peak is flagged. [T-RW-WEB-127]
- A9 (R8) Given lines changed and a seed, When the debris is built twice, Then both are equal and a larger change never yields fewer pieces. [T-RW-WEB-123]
- A10 (R8) Given 900 additions and 100 deletions, When the ejected figures are built, Then there are two, with those values, the added one launched rightward and the removed one leftward. [T-RW-WEB-138]
- A11 (R9) Given a count and a seed, When the warp streaks are built twice, Then both are equal and no two streaks share an angle. [T-RW-WEB-124]
- A12 (R10) Given languages with percents, When the blobs are built, Then the area ratio of any two blobs equals their percent ratio. [T-RW-WEB-125, T-RW-WEB-240]
- A13 (R11) Given progress samples from 0 to 1, When the speed profile is read, Then it starts at full speed, never increases and ends at the resting speed. [T-RW-WEB-126]
- A14 (R12) Given a count, a number of layers and a seed, When the field is built twice, Then both are equal and nearer layers are larger and faster on average. [T-RW-WEB-140]
- A15 (R13) Given a median of 240 minutes and a seed, When the minute stream is built twice, Then both are equal, the figures strictly increase, none exceeds the median and the last is the median. [T-RW-WEB-141]
- A16 (R14) Given a name and progress samples, When the decode frame is built, Then locked letters are the name's prefix, the rest are scrambled glyphs, the length and separator are constant, and progress 1 returns the name. [T-RW-WEB-144]
- A17 (R15) Given times across one period, When the shockwave is read, Then the opacity is 0 at the period's ends, positive inside and its steps stay small. [T-RW-WEB-145]
- A18 (R16) Given times from before the ignite to after it, When the ignite level is read, Then it is 0 before, 1 after, never decreases, and its slope is 0 at both ends. [T-RW-WEB-146]
- A19 (R10) Given shares of 67, 28.8, 3.3, 0.2, 0.2 and 0.6, When the blobs are built, Then the order is kept, the 0.2 blob has at least the minimum radius and is smaller than the 3.3 one. [T-RW-WEB-241]
- A20 (R10) Given a huge and a tiny language, When the blobs are built, Then the tiny blob's center is outside the huge one, and a single language keeps the full radius. [T-RW-WEB-242, T-RW-WEB-243]

## Decisions

- D1 Each builder is a pure function in its own file under `features/wrapped/scenes/`; the Pixi code only draws what it returns.
- D2 The seed is a named constant, so a slide looks the same every time it plays.
- D3 Scene text (numerals, names, figures) is decoration: the same values are in the page, hidden from sight but readable by assistive technology.
- D4 The month grid knows only the busiest date, so every other day is drawn neutral: no day is shown busier than the data says.
- D5 Background fields (embers, stars, dust) are one shared pure builder, `buildDepthField`, so every scene that wants depth gets the same layered parallax.
- D6 The busiest day date shines with a soft glow that breathes slowly, in phase at the start, and every loop (shockwave, glow) has a period dividing one shared loop length, so nothing pops at the wrap.

## Out of scope

- Judging how a scene looks: only the data fidelity is tested.
