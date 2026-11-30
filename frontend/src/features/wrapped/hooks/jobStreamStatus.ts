export const JobStreamStatus = {
	CONNECTING: 'connecting',
	RUNNING: 'running',
	DONE: 'done',
	FAILED: 'failed'
} as const;
export type JobStreamStatus = (typeof JobStreamStatus)[keyof typeof JobStreamStatus];
