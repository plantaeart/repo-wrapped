import { useEffect, useRef } from 'react';
import { cancelJob } from '@/shared/api/cancelJob';

/** Zero still defers past the synchronous unmount/remount of React's strict mode, which must not cancel. */
const CANCEL_DELAY_MS = 0;

/** Cancels job `id` when the page is left while `active`. A failed cancel is not actionable: the server expires jobs. */
export function useCancelOnLeave(id: string, active: boolean): void {
	const activeRef = useRef(active);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	useEffect(() => {
		activeRef.current = active;
	}, [active]);

	useEffect(() => {
		clearTimeout(timer.current);
		return () => {
			timer.current = setTimeout(() => {
				if (activeRef.current) void cancelJob(id).catch(() => undefined);
			}, CANCEL_DELAY_MS);
		};
	}, [id]);
}
