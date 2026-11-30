export const StepStatus = {
	TODO: 'todo',
	IN_PROGRESS: 'in-progress',
	REVIEW: 'review',
	DONE: 'done'
} as const;
export type StepStatus = (typeof StepStatus)[keyof typeof StepStatus];
export const STEP_STATUSES: readonly StepStatus[] = Object.values(StepStatus);
