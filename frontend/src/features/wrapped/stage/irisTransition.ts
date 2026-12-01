import { Graphics } from 'pixi.js';
import { easeOut } from '@/features/wrapped/slides/easeOut';
import { retire } from '@/features/wrapped/stage/retire';
import type { Transition } from '@/features/wrapped/stage/transition';
import type { TransitionContext } from '@/features/wrapped/stage/transitionContext';

const MASK_FILL = 0xffffff;
const HALF = 0.5;

/** The new scene opens as a circle growing from the middle, wide enough at the end to cover the corners. */
export function irisTransition({ stage, next, old, width, height }: TransitionContext): Transition {
	const mask = new Graphics();
	const reach = Math.hypot(width, height) * HALF;
	stage.addChild(mask);
	next.mask = mask;
	return {
		update: (progress) => {
			mask
				.clear()
				.circle(width * HALF, height * HALF, reach * easeOut(progress))
				.fill(MASK_FILL);
		},
		finish: () => {
			next.mask = null;
			mask.destroy();
			retire(old);
		}
	};
}
