import { PlaceholderSlide } from '@/features/wrapped/slides/PlaceholderSlide';
import type { SlideComponent } from '@/features/wrapped/slides/slideComponent';
import { HighlightKind } from '@/shared/enums/highlightKind';

/** The component of each highlight kind; every kind is a placeholder until the real slides land. */
export const slideRegistry: Record<HighlightKind, SlideComponent> = {
	[HighlightKind.OVERVIEW]: PlaceholderSlide,
	[HighlightKind.TOP_CONTRIBUTORS]: PlaceholderSlide,
	[HighlightKind.BUSIEST_DAY]: PlaceholderSlide,
	[HighlightKind.LONGEST_STREAK]: PlaceholderSlide,
	[HighlightKind.ACTIVITY_CLOCK]: PlaceholderSlide,
	[HighlightKind.BIGGEST_COMMIT]: PlaceholderSlide,
	[HighlightKind.PULL_REQUESTS]: PlaceholderSlide,
	[HighlightKind.LANGUAGES]: PlaceholderSlide
};
