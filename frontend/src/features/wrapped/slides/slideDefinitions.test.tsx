import { describe, expect, it } from 'vitest';
import { buildSlides } from '@/features/wrapped/slides/buildSlides';
import { highlightSlides } from '@/features/wrapped/slides/slideDefinitions';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { Wrapped } from '@/shared/api/wrappedSchema';
import { HighlightKind } from '@/shared/enums/highlightKind';
import {
	activityClockData,
	biggestCommitData,
	busiestDayData,
	languagesData,
	longestStreakData,
	overviewData,
	pullRequestsData,
	topContributorsData
} from '@/test_support/highlightFixtures';
import { wrappedFixture } from '@/test_support/storyFixture';

const everyHighlight = [
	{ kind: HighlightKind.OVERVIEW, data: overviewData },
	{ kind: HighlightKind.TOP_CONTRIBUTORS, data: topContributorsData },
	{ kind: HighlightKind.BUSIEST_DAY, data: busiestDayData },
	{ kind: HighlightKind.LONGEST_STREAK, data: longestStreakData },
	{ kind: HighlightKind.ACTIVITY_CLOCK, data: activityClockData },
	{ kind: HighlightKind.BIGGEST_COMMIT, data: biggestCommitData },
	{ kind: HighlightKind.PULL_REQUESTS, data: pullRequestsData(4) },
	{ kind: HighlightKind.LANGUAGES, data: languagesData }
] as Wrapped['highlights'];

describe('slide definitions', () => {
	it('T-RW-WEB-139 declares every highlight kind once, each with a transition, a scene, a text and a recap entry', () => {
		expect(Object.keys(highlightSlides).sort()).toEqual(Object.values(HighlightKind).sort());
		const slides = buildSlides({ ...wrappedFixture(false), highlights: everyHighlight });
		expect(slides.map((slide) => slide.kind)).toEqual([
			SlideKind.INTRO,
			...Object.values(HighlightKind),
			SlideKind.OUTRO
		]);
		for (const slide of slides) {
			expect(slide.transition).toBeTruthy();
			expect(slide.scene).toBeTypeOf('function');
			expect(slide.node).toBeTruthy();
		}
		const context = { repo: wrappedFixture(false).repo, login: undefined, period: undefined };
		for (const highlight of everyHighlight) {
			const entry = highlightSlides[highlight.kind].recap(highlight.data, context);
			expect(entry?.value).toBeTruthy();
			expect(entry?.label).toBeTruthy();
		}
	});
});
