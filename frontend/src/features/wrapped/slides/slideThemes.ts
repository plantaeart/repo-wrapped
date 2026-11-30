import type { SlideTheme } from '@/features/wrapped/slides/slideTheme';
import { SlideKind } from '@/features/wrapped/slides/slideKind';

const theme = (kind: SlideKind): SlideTheme => ({
	from: `--slide-${kind}-from`,
	to: `--slide-${kind}-to`
});

/** Each kind has its own gradient, defined in `tokens.css`. */
export const slideThemes: Record<SlideKind, SlideTheme> = {
	[SlideKind.INTRO]: theme(SlideKind.INTRO),
	[SlideKind.OVERVIEW]: theme(SlideKind.OVERVIEW),
	[SlideKind.TOP_CONTRIBUTORS]: theme(SlideKind.TOP_CONTRIBUTORS),
	[SlideKind.BUSIEST_DAY]: theme(SlideKind.BUSIEST_DAY),
	[SlideKind.LONGEST_STREAK]: theme(SlideKind.LONGEST_STREAK),
	[SlideKind.ACTIVITY_CLOCK]: theme(SlideKind.ACTIVITY_CLOCK),
	[SlideKind.BIGGEST_COMMIT]: theme(SlideKind.BIGGEST_COMMIT),
	[SlideKind.PULL_REQUESTS]: theme(SlideKind.PULL_REQUESTS),
	[SlideKind.LANGUAGES]: theme(SlideKind.LANGUAGES),
	[SlideKind.OUTRO]: theme(SlideKind.OUTRO)
};
