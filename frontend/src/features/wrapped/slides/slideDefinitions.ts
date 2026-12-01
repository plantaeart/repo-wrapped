import { activityClockDefinition } from '@/features/wrapped/slides/definitions/activityClockDefinition';
import { biggestCommitDefinition } from '@/features/wrapped/slides/definitions/biggestCommitDefinition';
import { busiestDayDefinition } from '@/features/wrapped/slides/definitions/busiestDayDefinition';
import { introDefinition } from '@/features/wrapped/slides/definitions/introDefinition';
import { languagesDefinition } from '@/features/wrapped/slides/definitions/languagesDefinition';
import { longestStreakDefinition } from '@/features/wrapped/slides/definitions/longestStreakDefinition';
import { outroDefinition } from '@/features/wrapped/slides/definitions/outroDefinition';
import { overviewDefinition } from '@/features/wrapped/slides/definitions/overviewDefinition';
import { pullRequestsDefinition } from '@/features/wrapped/slides/definitions/pullRequestsDefinition';
import { topContributorsDefinition } from '@/features/wrapped/slides/definitions/topContributorsDefinition';
import { defineSlide } from '@/features/wrapped/slides/defineSlide';
import type { SlideBuilder } from '@/features/wrapped/slides/slideBuilder';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import { HighlightKind } from '@/shared/enums/highlightKind';

export const introSlide: SlideBuilder = defineSlide(SlideKind.INTRO, introDefinition);
export const outroSlide: SlideBuilder = defineSlide(SlideKind.OUTRO, outroDefinition);

/**
 * Every highlight kind, declared once. The record is exhaustive over `HighlightKind`, so a new kind does not
 * typecheck until its definition is listed here.
 */
export const highlightSlides: Record<HighlightKind, SlideBuilder> = {
	[HighlightKind.OVERVIEW]: defineSlide(SlideKind.OVERVIEW, overviewDefinition),
	[HighlightKind.TOP_CONTRIBUTORS]: defineSlide(
		SlideKind.TOP_CONTRIBUTORS,
		topContributorsDefinition
	),
	[HighlightKind.BUSIEST_DAY]: defineSlide(SlideKind.BUSIEST_DAY, busiestDayDefinition),
	[HighlightKind.LONGEST_STREAK]: defineSlide(SlideKind.LONGEST_STREAK, longestStreakDefinition),
	[HighlightKind.ACTIVITY_CLOCK]: defineSlide(SlideKind.ACTIVITY_CLOCK, activityClockDefinition),
	[HighlightKind.BIGGEST_COMMIT]: defineSlide(SlideKind.BIGGEST_COMMIT, biggestCommitDefinition),
	[HighlightKind.PULL_REQUESTS]: defineSlide(SlideKind.PULL_REQUESTS, pullRequestsDefinition),
	[HighlightKind.LANGUAGES]: defineSlide(SlideKind.LANGUAGES, languagesDefinition)
};
