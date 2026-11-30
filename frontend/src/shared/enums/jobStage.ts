import type { components } from '@/shared/api/schema';

export const JobStage = {
	RESOLVING: 'resolving',
	REPOSITORY: 'repository',
	COMMITS: 'commits',
	PULL_REQUESTS: 'pull_requests',
	LANGUAGES: 'languages',
	ANALYSING: 'analysing'
} as const satisfies Record<string, components['schemas']['JobStage']>;
export type JobStage = (typeof JobStage)[keyof typeof JobStage];
