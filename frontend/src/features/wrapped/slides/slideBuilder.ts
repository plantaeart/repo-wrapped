import type { RecapEntry } from '@/features/wrapped/slides/recapEntry';
import type { Slide } from '@/features/wrapped/slides/slide';
import type { SlideContext } from '@/features/wrapped/slides/slideContext';

/** A definition bound to its kind: what `buildSlides` calls without knowing the data type. */
export type SlideBuilder = {
	build: (data: unknown, context: SlideContext, recap: readonly RecapEntry[]) => Slide;
	recap: (data: unknown, context: SlideContext) => RecapEntry | undefined;
};
