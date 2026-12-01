const HALF_TURN = Math.PI;
const SQUARE = 2;

/** When the first shockwave leaves the busiest day, in seconds. */
export const SHOCK_START = 2.2;
/** Seconds between two shockwaves: the loop every other repeating motion of the scene divides. */
export const SHOCK_PERIOD = 4.5;
const SHOCK_SPEED = 5;

/**
 * The shockwave at a time: how far it has spread (in cells) and how visible it is. It fades in from nothing and
 * back out to nothing over each period, so the repeat shows no jump.
 */
export function shockwaveAt(time: number): { radius: number; opacity: number } {
	const shock = time - SHOCK_START;
	if (shock < 0) return { radius: 0, opacity: 0 };
	const phase = (shock % SHOCK_PERIOD) / SHOCK_PERIOD;
	return {
		radius: phase * SHOCK_PERIOD * SHOCK_SPEED,
		opacity: Math.sin(phase * HALF_TURN) ** SQUARE
	};
}
