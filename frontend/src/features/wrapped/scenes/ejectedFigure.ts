import type { ImpactKind } from '@/features/wrapped/scenes/impactKind';

/** One number a commit impact throws out: what it counts, its value and its launch velocity (shares of the canvas unit per second, y negative is up) and spin (radians per second). */
export type EjectedFigure = {
	kind: ImpactKind;
	value: number;
	vx: number;
	vy: number;
	spin: number;
};
