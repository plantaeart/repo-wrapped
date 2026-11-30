import type { components } from '@/shared/api/schema';

export const JobStatus = {
	QUEUED: 'queued',
	RUNNING: 'running',
	SUCCEEDED: 'succeeded',
	FAILED: 'failed',
	CANCELLED: 'cancelled'
} as const satisfies Record<string, components['schemas']['JobStatus']>;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];
