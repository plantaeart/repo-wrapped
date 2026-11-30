import type { components } from '@/shared/api/schema';

export const HighlightKind = {
	OVERVIEW: 'overview',
	TOP_CONTRIBUTORS: 'top_contributors',
	BUSIEST_DAY: 'busiest_day',
	LONGEST_STREAK: 'longest_streak',
	ACTIVITY_CLOCK: 'activity_clock',
	BIGGEST_COMMIT: 'biggest_commit',
	PULL_REQUESTS: 'pull_requests',
	LANGUAGES: 'languages'
} as const satisfies Record<string, components['schemas']['Highlight']['kind']>;
export type HighlightKind = (typeof HighlightKind)[keyof typeof HighlightKind];
