import type { Highlight } from '@/shared/api/highlight';
import { HighlightKind } from '@/shared/enums/highlightKind';

const slide = (kind: HighlightKind): Highlight => ({ kind, data: {} }) as unknown as Highlight;

export const slidesFixture: Highlight[] = [
	slide(HighlightKind.OVERVIEW),
	slide(HighlightKind.BUSIEST_DAY),
	slide(HighlightKind.LANGUAGES)
];

export const wrappedFixture = (partial: boolean) => ({
	repo: {
		ref: { provider: 'github', owner: 'acme', name: 'rocket' },
		description: '',
		url: 'https://github.com/acme/rocket',
		defaultBranch: 'main',
		stars: 3,
		createdAt: '2020-01-01T00:00:00Z'
	},
	filter: {},
	generatedAt: '2024-01-01T00:00:00Z',
	partial,
	highlights: slidesFixture
});
