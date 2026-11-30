import type { ReactNode } from 'react';
import { ActivityClockSlide } from '@/features/wrapped/slides/ActivityClockSlide';
import { BiggestCommitSlide } from '@/features/wrapped/slides/BiggestCommitSlide';
import { BusiestDaySlide } from '@/features/wrapped/slides/BusiestDaySlide';
import { LanguagesSlide } from '@/features/wrapped/slides/LanguagesSlide';
import { LongestStreakSlide } from '@/features/wrapped/slides/LongestStreakSlide';
import { OverviewSlide } from '@/features/wrapped/slides/OverviewSlide';
import { PullRequestsSlide } from '@/features/wrapped/slides/PullRequestsSlide';
import { TopContributorsSlide } from '@/features/wrapped/slides/TopContributorsSlide';
import type { Highlight } from '@/shared/api/highlight';
import { HighlightKind } from '@/shared/enums/highlightKind';

/** The slide of a highlight, narrowed by its kind; `undefined` for a kind this app has no slide for. */
export function highlightSlide(highlight: Highlight, user: boolean): ReactNode | undefined {
	switch (highlight.kind) {
		case HighlightKind.OVERVIEW:
			return <OverviewSlide data={highlight.data} user={user} />;
		case HighlightKind.TOP_CONTRIBUTORS:
			return <TopContributorsSlide data={highlight.data} />;
		case HighlightKind.BUSIEST_DAY:
			return <BusiestDaySlide data={highlight.data} />;
		case HighlightKind.LONGEST_STREAK:
			return <LongestStreakSlide data={highlight.data} />;
		case HighlightKind.ACTIVITY_CLOCK:
			return <ActivityClockSlide data={highlight.data} />;
		case HighlightKind.BIGGEST_COMMIT:
			return <BiggestCommitSlide data={highlight.data} />;
		case HighlightKind.PULL_REQUESTS:
			return <PullRequestsSlide data={highlight.data} />;
		case HighlightKind.LANGUAGES:
			return <LanguagesSlide data={highlight.data} />;
		default:
			return undefined;
	}
}
