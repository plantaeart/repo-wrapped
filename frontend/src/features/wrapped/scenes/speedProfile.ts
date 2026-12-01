/** Seconds the warp takes to brake from full speed to its resting drift. */
export const BRAKE_SECONDS = 2.5;
/** Speed multiplier the warp rests at once it has braked. */
export const REST_SPEED = 0.06;
const BRAKE_POWER = 2;

/** Speed multiplier after `seconds`: 1 at full speed, never rising, `REST_SPEED` from `BRAKE_SECONDS` on. */
export function speedProfile(seconds: number): number {
	const left = 1 - Math.min(Math.max(seconds / BRAKE_SECONDS, 0), 1);
	return REST_SPEED + (1 - REST_SPEED) * left ** BRAKE_POWER;
}

/** Distance travelled after `seconds` at `speedProfile` speed: the area under it, so scenery keeps pace with the braking. */
export function warpDistance(seconds: number): number {
	const share = Math.min(Math.max(seconds / BRAKE_SECONDS, 0), 1);
	const braked = (1 - (1 - share) ** (BRAKE_POWER + 1)) * (BRAKE_SECONDS / (BRAKE_POWER + 1));
	return Math.max(seconds, 0) * REST_SPEED + (1 - REST_SPEED) * braked;
}
