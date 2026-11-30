import { describe, expect, it } from 'vitest';
import { buildSlides } from '@/features/wrapped/slides/buildSlides';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { Wrapped } from '@/shared/api/wrappedSchema';
import { wrappedFixture } from '@/test_support/storyFixture';

const kinds = (wrapped: Wrapped) => buildSlides(wrapped).map((slide) => slide.kind);

describe('buildSlides', () => {
	it('T-RW-WEB-040 puts one slide per highlight between the intro and the outro', () => {
		expect(kinds(wrappedFixture(false))).toEqual([
			SlideKind.INTRO,
			SlideKind.OVERVIEW,
			SlideKind.BUSIEST_DAY,
			SlideKind.LANGUAGES,
			SlideKind.OUTRO
		]);
	});

	it('T-RW-WEB-041 skips a highlight of an unknown kind and keeps the others', () => {
		const wrapped = wrappedFixture(false);
		const unknown = { kind: 'astrology', data: {} } as unknown as Wrapped['highlights'][number];
		wrapped.highlights.splice(1, 0, unknown);
		expect(kinds(wrapped)).toEqual([
			SlideKind.INTRO,
			SlideKind.OVERVIEW,
			SlideKind.BUSIEST_DAY,
			SlideKind.LANGUAGES,
			SlideKind.OUTRO
		]);
	});
});
