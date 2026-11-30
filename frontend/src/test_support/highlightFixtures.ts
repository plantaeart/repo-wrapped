import type { components } from '@/shared/api/schema';

const HOURS = 24;
const PEAK_HOUR = 22;
const PEAK_COMMITS = 90;

type Schemas = components['schemas'];

export const overviewData: Schemas['OverviewData'] = {
	commits: 1234,
	additions: 56789,
	deletions: 4321,
	contributors: 17,
	firstCommitAt: '2020-01-01T00:00:00Z',
	ageDays: 400,
	sharePercent: 12.5
};

export const topContributorsData: Schemas['TopContributorsData'] = {
	contributors: 17,
	top: [
		{ name: 'Ada', commits: 300, sharePercent: 24 },
		{ name: 'Linus', commits: 200, sharePercent: 16 }
	]
};

export const busiestDayData: Schemas['BusiestDayData'] = {
	date: '2024-03-05T00:00:00Z',
	commits: 42
};

export const longestStreakData: Schemas['LongestStreakData'] = {
	days: 21,
	start: '2024-01-01T00:00:00Z',
	end: '2024-01-21T00:00:00Z'
};

export const activityClockData: Schemas['ActivityClockData'] = {
	hours: Array.from({ length: HOURS }, (_, hour) => (hour === PEAK_HOUR ? PEAK_COMMITS : hour)),
	peakHour: PEAK_HOUR,
	chronotype: 'night_owl'
};

export const biggestCommitData: Schemas['BiggestCommitData'] = {
	sha: 'abcdef1234567890',
	headline: 'Rewrite everything',
	author: 'Grace',
	additions: 900,
	deletions: 100,
	committedAt: '2023-06-01T00:00:00Z'
};

export const pullRequestsData = (medianMergeHours: number): Schemas['PullRequestsData'] => ({
	opened: 80,
	merged: 60,
	medianMergeHours
});

export const languagesData: Schemas['LanguagesData'] = {
	languages: [
		{ name: 'Go', bytes: 600, percent: 60 },
		{ name: 'TypeScript', bytes: 300, percent: 30 },
		{ name: 'other', bytes: 100, percent: 10 }
	]
};
