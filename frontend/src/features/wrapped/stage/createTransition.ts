import { fadeTransition } from '@/features/wrapped/stage/fadeTransition';
import { irisTransition } from '@/features/wrapped/stage/irisTransition';
import { rippleTransition } from '@/features/wrapped/stage/rippleTransition';
import { shatterTransition } from '@/features/wrapped/stage/shatterTransition';
import { sliceTransition } from '@/features/wrapped/stage/sliceTransition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import type { Transition } from '@/features/wrapped/stage/transition';
import type { TransitionContext } from '@/features/wrapped/stage/transitionContext';
import { zoomTransition } from '@/features/wrapped/stage/zoomTransition';

/** The transition of a kind; with no old scene to replace, whatever the kind, the new one fades in. */
export function createTransition(kind: SlideTransition, context: TransitionContext): Transition {
	if (!context.old) return fadeTransition(context);
	switch (kind) {
		case SlideTransition.IRIS:
			return irisTransition(context);
		case SlideTransition.SLICE:
			return sliceTransition(context);
		case SlideTransition.ZOOM:
			return zoomTransition(context);
		case SlideTransition.RIPPLE:
			return rippleTransition(context);
		case SlideTransition.SHATTER:
			return shatterTransition(context);
	}
}
