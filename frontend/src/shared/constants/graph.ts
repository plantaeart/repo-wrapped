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
/** Dots that travel along a branch, and the duration range of one trip in seconds. */
export const GRAPH_TRAVELER_COUNT = 5;
export const GRAPH_TRIP_MIN_S = 16;
export const GRAPH_TRIP_SPREAD_S = 12;
export const GRAPH_TRAVELER_DELAY_SPREAD_S = 8;
export const GRAPH_DOT_RADIUS = 4;
export const GRAPH_TRAVELER_RADIUS = 6;
