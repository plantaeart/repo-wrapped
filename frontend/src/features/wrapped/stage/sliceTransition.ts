import { Graphics } from 'pixi.js';
import { easeOut } from '@/features/wrapped/slides/easeOut';
import { retire } from '@/features/wrapped/stage/retire';
import type { Transition } from '@/features/wrapped/stage/transition';
import type { TransitionContext } from '@/features/wrapped/stage/transitionContext';

const MASK_FILL = 0xffffff;
const BAR_COUNT = 8;
/** How much of the progress is spent staggering the bars: each bar starts a little after the previous one. */
const STAGGER = 0.5;
const PAIR = 2;

/** The new scene wipes in as horizontal bars, alternately from the left and from the right. */
export function sliceTransition({
	stage,
	next,
	old,
	width,
	height
}: TransitionContext): Transition {
	const mask = new Graphics();
	const barHeight = height / BAR_COUNT;
	stage.addChild(mask);
	next.mask = mask;
	return {
		update: (progress) => {
			mask.clear();
			for (let bar = 0; bar < BAR_COUNT; bar += 1) {
				const local = Math.min(
					Math.max(progress * (1 + STAGGER) - (bar / BAR_COUNT) * STAGGER, 0),
					1
				);
				const covered = width * easeOut(local);
				const left = bar % PAIR === 0 ? 0 : width - covered;
				mask.rect(left, bar * barHeight, covered, barHeight + 1).fill(MASK_FILL);
			}
		},
		finish: () => {
			next.mask = null;
			mask.destroy();
			retire(old);
		}
	};
}
