import { useNavigate, useParams } from 'react-router';
import { JobFailure } from '@/features/wrapped/components/JobFailure';
import { JobProgress } from '@/features/wrapped/components/JobProgress';
import { PartialNotice } from '@/features/wrapped/components/PartialNotice';
import { StoryPlayer } from '@/features/wrapped/components/StoryPlayer';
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

	switch (state.status) {
		case JobStreamStatus.CONNECTING:
			return <JobProgress id={id} stage={undefined} current={0} />;
		case JobStreamStatus.RUNNING:
			return <JobProgress id={id} stage={state.stage} current={state.current} />;
		case JobStreamStatus.FAILED:
			return <JobFailure code={state.code} />;
		case JobStreamStatus.DONE:
			return (
				<StoryPlayer
					slides={state.wrapped.highlights}
					notice={state.wrapped.partial ? <PartialNotice /> : undefined}
					onClose={() => void navigate(AppRoute.HOME)}
				/>
			);
	}
}
