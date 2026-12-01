import type { EjectedFigure } from '@/features/wrapped/scenes/ejectedFigure';
import { ImpactKind } from '@/features/wrapped/scenes/impactKind';
import { seededRandom } from '@/shared/ui/seededRandom';

// Launch angle is measured from straight up, so a figure always leaves upward and sideways.
const MIN_TILT = 0.2;
const TILT_SPREAD = 0.3;
const MIN_SPEED = 1.1;
const SPEED_SPREAD = 0.3;
const MIN_SPIN = 1.8;
const SPIN_SPREAD = 1.2;

/** The added figure is launched up and to the right, the removed one up and to the left, each with its own seeded speed and spin. */
export function buildEjectedNumbers(
	additions: number,
	deletions: number,
	seed: number
): [EjectedFigure, EjectedFigure] {
	const random = seededRandom(seed);
	const launch = (kind: ImpactKind, value: number, side: number): EjectedFigure => {
		const tilt = MIN_TILT + random() * TILT_SPREAD;
		const speed = MIN_SPEED + random() * SPEED_SPREAD;
		return {
			kind,
			value,
			vx: side * Math.sin(tilt) * speed,
			vy: -Math.cos(tilt) * speed,
			spin: side * (MIN_SPIN + random() * SPIN_SPREAD)
		};
	};
	return [launch(ImpactKind.ADDITION, additions, 1), launch(ImpactKind.DELETION, deletions, -1)];
}
