import type { Transition } from '@/features/wrapped/stage/transition';
import type { TransitionContext } from '@/features/wrapped/stage/transitionContext';
import { retire } from '@/features/wrapped/stage/retire';

/** The first scene of a story has nothing to replace: it fades in. */
export function fadeTransition({ next, old }: TransitionContext): Transition {
	next.alpha = 0;
	return {
		update: (progress) => {
			next.alpha = progress;
		},
		finish: () => {
			next.alpha = 1;
			retire(old);
		}
	};
}
