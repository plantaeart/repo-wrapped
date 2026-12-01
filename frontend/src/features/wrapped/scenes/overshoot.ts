const BACK = 2.2;
const CUBE = 3;
const SQUARE = 2;

/** Rises from 0 to 1 and overshoots slightly before settling; clamps `t` to [0, 1]. */
export function overshoot(t: number): number {
	const x = Math.min(1, Math.max(0, t)) - 1;
	return 1 + (BACK + 1) * x ** CUBE + BACK * x ** SQUARE;
}
