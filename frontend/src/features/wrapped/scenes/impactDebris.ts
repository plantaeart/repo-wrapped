import type { ImpactKind } from '@/features/wrapped/scenes/impactKind';

/** One piece flung by the impact: launch angle in radians (screen space, up is negative), speed and size in 0..1, and what it stands for. */
export type ImpactDebris = {
	angle: number;
	speed: number;
	size: number;
	kind: ImpactKind;
};
