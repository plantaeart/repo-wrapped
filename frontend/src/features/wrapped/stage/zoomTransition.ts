import { easeOut } from '@/features/wrapped/slides/easeOut';
import { centerPivot, resetPivot } from '@/features/wrapped/stage/centerPivot';
import { retire } from '@/features/wrapped/stage/retire';
import type { Transition } from '@/features/wrapped/stage/transition';
import type { TransitionContext } from '@/features/wrapped/stage/transitionContext';

const OLD_GROWTH = 1.6;
const NEXT_START_SCALE = 0.7;

/** The old scene rushes toward the viewer and fades; the new one settles in from a little farther away. */
export function zoomTransition({ next, old, width, height }: TransitionContext): Transition {
	centerPivot(next, width, height);
	if (old) centerPivot(old, width, height);
	next.alpha = 0;
	return {
		update: (progress) => {
			const eased = easeOut(progress);
			if (old) {
				old.scale.set(1 + OLD_GROWTH * eased);
				old.alpha = 1 - eased;
			}
			next.scale.set(NEXT_START_SCALE + (1 - NEXT_START_SCALE) * eased);
			next.alpha = eased;
		},
		finish: () => {
			resetPivot(next);
			retire(old);
		}
	};
}
