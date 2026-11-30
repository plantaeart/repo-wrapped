import type { StepStatus } from './stepStatus.ts';

/** One row of plans/STATUS.md. `folder` is null for steps done before the plan folders existed. */
export interface StepRow {
	step: number;
	name: string;
	folder: string | null;
	needs: number[];
	status: StepStatus;
	specs: string[];
	commit: string | null;
	updated: string | null;
}
