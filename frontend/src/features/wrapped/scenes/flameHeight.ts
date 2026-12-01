export const FLAME_MIN = 0.7;
export const FLAME_MAX = 1;
const SATURATION_DAYS = 20;

/** The flame's height as a share of its full height: grows with the streak, saturating at FLAME_MAX. */
export function flameHeight(days: number): number {
	const grown = 1 - Math.exp(-Math.max(0, days) / SATURATION_DAYS);
	return FLAME_MIN + (FLAME_MAX - FLAME_MIN) * grown;
}
