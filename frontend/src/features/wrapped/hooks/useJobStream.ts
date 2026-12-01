import { useEffect, useState } from 'react';
import { JobStreamStatus } from '@/features/wrapped/hooks/jobStreamStatus';
import type { JobStreamState } from '@/features/wrapped/hooks/jobStreamState';
import { nextJobStreamState } from '@/features/wrapped/hooks/nextJobStreamState';
import { jobEventsPath } from '@/shared/constants/apiPaths';
import { ErrorCode } from '@/shared/enums/errorCode';
import { JobEventType } from '@/shared/enums/jobEventType';

const browserEventSource = (url: string) => new EventSource(url);

const ERROR_EVENT = 'error';

const CONNECTING: JobStreamState = { status: JobStreamStatus.CONNECTING };

/**
 * `createEventSource` must be stable (module-level or memoised): a new function reopens the stream.
 * A browser dropping the connection reconnects by itself (`Last-Event-ID` makes the replay lossless);
 * only a connection closed for good, such as an unknown job, fails the stream.
 */
export function useJobStream(
	id: string,
	createEventSource: (url: string) => EventSource = browserEventSource
): JobStreamState {
	const [latest, setLatest] = useState<{ id: string; state: JobStreamState }>({
		id,
		state: CONNECTING
	});

	useEffect(() => {
		const source = createEventSource(jobEventsPath(id));
		let state = CONNECTING;
		const onEvent = (event: Event) => {
			const next = nextJobStreamState((event as MessageEvent<string>).data, state);
			state = next;
			setLatest({ id, state: next });
			if (next.status === JobStreamStatus.DONE || next.status === JobStreamStatus.FAILED)
				source.close();
		};
		const onError = () => {
			if (source.readyState !== source.CLOSED) return;
			setLatest({ id, state: { status: JobStreamStatus.FAILED, code: ErrorCode.CLIENT_NETWORK } });
			source.close();
		};
		for (const type of Object.values(JobEventType)) source.addEventListener(type, onEvent);
		source.addEventListener(ERROR_EVENT, onError);
		return () => source.close();
	}, [id, createEventSource]);

	// A state left over from another id is stale: show connecting until the new stream speaks.
	return latest.id === id ? latest.state : CONNECTING;
}
