import type { Slide } from '@/features/wrapped/slides/slide';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { Highlight } from '@/shared/api/highlight';
import type { Wrapped } from '@/shared/api/wrappedSchema';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { busiestDayData, languagesData, overviewData } from '@/test_support/highlightFixtures';

const slide = (kind: SlideKind): Slide => ({
	kind,
	transition: SlideTransition.IRIS,
	node: <h2>{kind}</h2>,
	scene: undefined
});

/** Three labelled slides for the player, which does not care what a slide shows. */
export const slidesFixture: Slide[] = [
	slide(SlideKind.OVERVIEW),
	slide(SlideKind.BUSIEST_DAY),
	slide(SlideKind.LANGUAGES)
];

const highlights = [
	{ kind: HighlightKind.OVERVIEW, data: overviewData },
	{ kind: HighlightKind.BUSIEST_DAY, data: busiestDayData },
	{ kind: HighlightKind.LANGUAGES, data: languagesData }
] satisfies Highlight[];

export const wrappedFixture = (partial: boolean, login?: string): Wrapped => ({
	repo: {
		ref: { provider: 'github', owner: 'acme', name: 'rocket' },
		description: '',
		url: 'https://github.com/acme/rocket',
		defaultBranch: 'main',
		stars: 3,
		createdAt: '2020-01-01T00:00:00Z'
	},
	filter: login === undefined ? {} : { login },
	generatedAt: '2024-01-01T00:00:00Z',
	partial,
	highlights
});
