import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router';
import { JobFailure } from '@/features/wrapped/components/JobFailure';
import { JobProgress } from '@/features/wrapped/components/JobProgress';
import { PartialNotice } from '@/features/wrapped/components/PartialNotice';
import { StoryPlayer } from '@/features/wrapped/components/StoryPlayer';
import { buildSlides } from '@/features/wrapped/slides/buildSlides';
import { JobStreamStatus } from '@/features/wrapped/hooks/jobStreamStatus';
import { useCancelOnLeave } from '@/features/wrapped/hooks/useCancelOnLeave';
import { useJobStream } from '@/features/wrapped/hooks/useJobStream';
import { AppRoute, WRAPPED_ID_PARAM } from '@/shared/constants/appRoute';

export function WrappedPage() {
	const id = useParams()[WRAPPED_ID_PARAM] ?? '';
	const state = useJobStream(id);
	const navigate = useNavigate();
	useCancelOnLeave(
		id,
		state.status === JobStreamStatus.CONNECTING || state.status === JobStreamStatus.RUNNING
	);

	const wrapped = state.status === JobStreamStatus.DONE ? state.wrapped : undefined;
	const slides = useMemo(() => (wrapped ? buildSlides(wrapped) : []), [wrapped]);

	switch (state.status) {
		case JobStreamStatus.CONNECTING:
			return <JobProgress stage={undefined} current={0} total={0} />;
		case JobStreamStatus.RUNNING:
			return <JobProgress stage={state.stage} current={state.current} total={state.total} />;
		case JobStreamStatus.FAILED:
			return <JobFailure code={state.code} />;
		case JobStreamStatus.DONE:
			return (
				<StoryPlayer
					slides={slides}
					notice={state.wrapped.partial ? <PartialNotice /> : undefined}
					onClose={() => void navigate(AppRoute.HOME)}
				/>
			);
	}
}
