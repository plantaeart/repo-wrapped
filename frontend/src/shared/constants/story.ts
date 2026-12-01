/** How long one slide stays on screen. */
export const SLIDE_DURATION_MS = 6000;
/** Resolution of the progress bar and of the slide timer. */
export const PROGRESS_TICK_MS = 50;
/** Share of the stage width, from the left, where a tap goes back; the rest goes forward. */
export const TAP_ZONE_SPLIT = 0.5;
/** A press held longer than this pauses the story and its release is not a tap. */
export const HOLD_MS = 200;
/** How long a figure takes to count up from 0 to its value. */
export const COUNT_UP_MS = 1200;
/** Steepness of the count-up deceleration: 1 is linear, higher slows the end more. */
export const EASE_OUT_POWER = 3;
/** How long a scene takes to replace the previous one on the canvas. */
export const TRANSITION_MS = 1000;
/** Limits of the canvas resolution: sharp on dense screens without drawing more pixels than needed. */
export const MAX_RESOLUTION = 2;
export const MS_PER_SECOND = 1000;
/** The speed-effect figure counts up a little longer, braking toward its value. */
export const SPEED_COUNT_UP_MS = 1800;
export const INITIALS_MAX = 2;
/** Time constant of the progress count easing toward the latest reported count: about 63% of the gap closes in this time. */
export const SMOOTH_NUMBER_TAU_MS = 400;
/** Within this distance of its target the eased count lands on it, so it ends exactly there. */
export const SMOOTH_NUMBER_SNAP = 0.5;
