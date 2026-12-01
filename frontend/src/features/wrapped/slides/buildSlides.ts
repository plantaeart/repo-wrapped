import {
	highlightSlides,
	introSlide,
	outroSlide
} from '@/features/wrapped/slides/slideDefinitions';
import type { Slide } from '@/features/wrapped/slides/slide';
import type { SlideBuilder } from '@/features/wrapped/slides/slideBuilder';
import type { SlideContext } from '@/features/wrapped/slides/slideContext';
import { periodLabel } from '@/features/wrapped/slides/periodLabel';
import type { Wrapped } from '@/shared/api/wrappedSchema';

const builderOf = (kind: string): SlideBuilder | undefined =>
	Object.hasOwn(highlightSlides, kind)
		? highlightSlides[kind as keyof typeof highlightSlides]
		: undefined;

/** Intro, one slide per known highlight in the order received, outro; a kind this app does not know is skipped. */
export function buildSlides(wrapped: Wrapped): Slide[] {
	const context: SlideContext = {
		repo: wrapped.repo,
		login: wrapped.filter.login,
		period: periodLabel(wrapped.filter)
	};
	const known = wrapped.highlights.flatMap((highlight) => {
		const builder = builderOf(highlight.kind);
		return builder ? [{ data: highlight.data, builder }] : [];
	});
	const recap = known.flatMap(({ data, builder }) => builder.recap(data, context) ?? []);
	return [
		introSlide.build(null, context, recap),
		...known.map(({ data, builder }) => builder.build(data, context, recap)),
		outroSlide.build(null, context, recap)
	];
}
