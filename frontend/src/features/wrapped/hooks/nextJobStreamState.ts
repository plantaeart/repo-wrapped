import { JobStreamStatus } from '@/features/wrapped/hooks/jobStreamStatus';
import type { JobStreamState } from '@/features/wrapped/hooks/jobStreamState';
import { jobEventSchema } from '@/shared/api/jobEventSchema';
import { ErrorCode } from '@/shared/enums/errorCode';
import { JobEventType } from '@/shared/enums/jobEventType';

const INVALID: JobStreamState = {
	status: JobStreamStatus.FAILED,
	code: ErrorCode.CLIENT_INVALID_RESPONSE
};

function parseJson(data: string): unknown {
	try {
		return JSON.parse(data);
	} catch {
		return undefined;
	}
}

/**
 * The state after one SSE event body; a body that is not a valid event envelope fails the stream.
 * Within one stage the counter never goes down: a new fetch of the stage may report a smaller one.
 */
export function nextJobStreamState(data: string, previous: JobStreamState): JobStreamState {
	const parsed = jobEventSchema.safeParse(parseJson(data));
	if (!parsed.success) return INVALID;
	const event = parsed.data;
	switch (event.type) {
		case JobEventType.PROGRESS:
			return {
				status: JobStreamStatus.RUNNING,
				stage: event.stage,
				current: Math.max(
					event.count ?? 0,
					previous.status === JobStreamStatus.RUNNING && previous.stage === event.stage
						? previous.current
						: 0
				),
				total: event.total
			};
		case JobEventType.RESULT:
			return event.result ? { status: JobStreamStatus.DONE, wrapped: event.result } : INVALID;
		case JobEventType.FAILED:
			return event.failure ? { status: JobStreamStatus.FAILED, code: event.failure.code } : INVALID;
		case JobEventType.CANCELLED:
			return { status: JobStreamStatus.FAILED, code: ErrorCode.CLIENT_CANCELLED };
	}
}
