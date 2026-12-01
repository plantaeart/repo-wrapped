import type { RecapEntry } from '@/features/wrapped/slides/recapEntry';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import { wrappedFixture } from '@/test_support/storyFixture';

/** The props a slide text receives, for the fixture repository: global, or for `login`. */
export function slideProps<D>(
	data: D,
	login?: string,
	recap: readonly RecapEntry[] = []
): SlideTextProps<D> {
	return { data, context: { repo: wrappedFixture(false, login).repo, login }, recap };
}
