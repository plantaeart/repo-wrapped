import type { JobStreamStatus } from '@/features/wrapped/hooks/jobStreamStatus';
import type { Wrapped } from '@/shared/api/wrappedSchema';
import type { ErrorCode } from '@/shared/enums/errorCode';
import type { JobStage } from '@/shared/enums/jobStage';

export type JobStreamState =
	| { status: typeof JobStreamStatus.CONNECTING }
	| {
			status: typeof JobStreamStatus.RUNNING;
			stage: JobStage | undefined;
			current: number;
			total: number;
	  }
	| { status: typeof JobStreamStatus.DONE; wrapped: Wrapped }
	| { status: typeof JobStreamStatus.FAILED; code: ErrorCode };
