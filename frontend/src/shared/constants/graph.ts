/** Drawing space of the background; the SVG scales it to cover any screen. */
export const GRAPH_WIDTH = 1440;
export const GRAPH_HEIGHT = 900;
export const GRAPH_SEED = 20261130;
/** Parallel branches, the distance between two commits of a branch and how far a branch wanders from its lane. */
export const GRAPH_BRANCH_COUNT = 6;
export const GRAPH_STEP = 120;
export const GRAPH_WOBBLE = 160;
/** Chance that a vertex of a branch holds a commit dot. */
export const GRAPH_COMMIT_CHANCE = 0.45;
/** Dots that travel along a branch. */
export const GRAPH_TRAVELER_COUNT = 5;
/** Trip durations in seconds, cycled over the travelers; each divides `GRAPH_LOOP_S`, so the whole scene repeats exactly. */
export const GRAPH_LOOP_S = 80;
const TRIP_QUICK_S = 16;
const TRIP_STEADY_S = 20;
const TRIP_SLOW_S = 40;
export const GRAPH_TRIP_DURATIONS_S = [TRIP_QUICK_S, TRIP_STEADY_S, TRIP_SLOW_S] as const;
/** Share of a trip spent fading in at its start and out at its end, so a dot never pops at the wrap. */
export const GRAPH_FADE_SHARE = 0.08;
export const GRAPH_DOT_RADIUS = 4;
export const GRAPH_TRAVELER_RADIUS = 6;
