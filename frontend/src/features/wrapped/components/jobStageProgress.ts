import { JobStage } from '@/shared/enums/jobStage';

const STAGES: readonly JobStage[] = Object.values(JobStage);

/** How many stages a job passes through. */
export const STAGE_COUNT = STAGES.length;

/** 0 before the first stage is known, then 1 for the first stage up to `STAGE_COUNT` for the last. */
export const stagePosition = (stage: JobStage | undefined): number =>
	stage === undefined ? 0 : STAGES.indexOf(stage) + 1;
