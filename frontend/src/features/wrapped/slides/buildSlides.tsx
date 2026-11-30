import { highlightSlide } from '@/features/wrapped/slides/highlightSlide';
import { IntroSlide } from '@/features/wrapped/slides/IntroSlide';
import { OutroSlide } from '@/features/wrapped/slides/OutroSlide';
import type { Slide } from '@/features/wrapped/slides/slide';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { Wrapped } from '@/shared/api/wrappedSchema';

/** Intro, one slide per known highlight in the order received, outro. */
export function buildSlides(wrapped: Wrapped): Slide[] {
	const user = wrapped.filter.login !== undefined;
	const highlights = wrapped.highlights.flatMap((highlight): Slide[] => {
		const node = highlightSlide(highlight, user);
		return node === undefined ? [] : [{ kind: highlight.kind, node }];
	});
	return [
		{ kind: SlideKind.INTRO, node: <IntroSlide wrapped={wrapped} /> },
		...highlights,
		{ kind: SlideKind.OUTRO, node: <OutroSlide wrapped={wrapped} /> }
	];
}
