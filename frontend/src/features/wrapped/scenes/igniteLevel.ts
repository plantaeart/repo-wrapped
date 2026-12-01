const IGNITE_AT = 1.5;
const IGNITE_TIME = 0.9;
const SMOOTH_A = 3;
const SMOOTH_B = 2;

/** How lit the busiest day is at a time, from 0 to 1, easing in and out so it neither snaps on nor stops short. */
export function igniteLevel(time: number): number {
	const x = Math.min(1, Math.max(0, (time - IGNITE_AT) / IGNITE_TIME));
	return x * x * (SMOOTH_A - SMOOTH_B * x);
}
