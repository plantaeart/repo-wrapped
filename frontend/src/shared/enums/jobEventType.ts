import type { components } from '@/shared/api/schema';

export const JobEventType = {
	PROGRESS: 'progress',
	RESULT: 'result',
	FAILED: 'failed',
	CANCELLED: 'cancelled'
} as const satisfies Record<string, components['schemas']['JobEventType']>;
export type JobEventType = (typeof JobEventType)[keyof typeof JobEventType];
