import { Graphics } from 'pixi.js';
import { easeOut } from '@/features/wrapped/slides/easeOut';
import { centerPivot, resetPivot } from '@/features/wrapped/stage/centerPivot';
import { retire } from '@/features/wrapped/stage/retire';
import type { Transition } from '@/features/wrapped/stage/transition';
import type { TransitionContext } from '@/features/wrapped/stage/transitionContext';

const MASK_FILL = 0xffffff;
const RING_COLOR = 0xffffff;
const HALF = 0.5;
const RING_COUNT = 3;
const RING_GAP = 0.12;
const RING_WIDTH = 3;
const RING_ALPHA = 0.55;
const SETTLE_FROM = 1.08;

/** A shockwave: the new scene is uncovered by a growing circle trailed by fading rings, and settles from slightly zoomed. */
export function rippleTransition({
	stage,
	next,
	old,
	width,
	height
}: TransitionContext): Transition {
	const mask = new Graphics();
	const rings = new Graphics();
	const reach = Math.hypot(width, height) * HALF;
	centerPivot(next, width, height);
	stage.addChild(mask, rings);
	next.mask = mask;
	return {
		update: (progress) => {
			const eased = easeOut(progress);
			mask
				.clear()
				.circle(width * HALF, height * HALF, reach * eased)
				.fill(MASK_FILL);
			next.scale.set(SETTLE_FROM - (SETTLE_FROM - 1) * eased);
			rings.clear();
			for (let ring = 0; ring < RING_COUNT; ring += 1) {
				const radius = reach * Math.max(eased - ring * RING_GAP, 0);
				rings
					.circle(width * HALF, height * HALF, radius)
					.stroke({ width: RING_WIDTH, color: RING_COLOR, alpha: RING_ALPHA * (1 - progress) });
			}
		},
		finish: () => {
			next.mask = null;
			mask.destroy();
			rings.destroy();
			resetPivot(next);
			retire(old);
		}
	};
}
