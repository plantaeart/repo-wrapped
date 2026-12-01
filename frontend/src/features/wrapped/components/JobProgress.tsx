import styles from '@/features/wrapped/components/JobProgress.module.css';
import { STAGE_COUNT, stagePosition } from '@/features/wrapped/components/jobStageProgress';
import { CountBlock } from '@/features/wrapped/components/CountBlock';
import { StateScreen } from '@/features/wrapped/components/StateScreen';
import { Role } from '@/shared/constants/htmlAttributes';
import { JobStage } from '@/shared/enums/jobStage';
import type { MessageKey } from '@/shared/i18n/messageKey';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BasePanel } from '@/shared/ui/base/BasePanel';
import { BaseProgress } from '@/shared/ui/base/BaseProgress';

/** The stages that count something: while their total is unknown, the count bar is indeterminate and says so. */
const COUNTING_MESSAGE: Partial<Record<JobStage, MessageKey>> = {
	[JobStage.COMMITS]: 'wrapped.counting.commits',
	[JobStage.PULL_REQUESTS]: 'wrapped.counting.pull_requests'
};

/** The stage a running job is in and, once it has counted something, the counter; with a known `total`, a bar of it, until then an indeterminate one on a counted stage. */
export function JobProgress({
	stage,
	current,
	total
}: {
	stage: JobStage | undefined;
	current: number;
	total: number;
}) {
	const t = useTranslate();
	const countingMessage = total === 0 && stage ? COUNTING_MESSAGE[stage] : undefined;
	return (
		<StateScreen>
			<BasePanel title={t('wrapped.progressTitle')}>
				<BaseProgress
					label={t('wrapped.progressLabel')}
					value={stagePosition(stage)}
					max={STAGE_COUNT}
				/>
				{countingMessage && <BaseProgress label={t('wrapped.countLabel')} />}
				<div role={Role.STATUS} className={styles.status}>
					<p className={styles.stage}>{t(stage ? `stage.${stage}` : 'stage.connecting')}</p>
					{total > 0 ? (
						<CountBlock key={stage} current={current} total={total} />
					) : current > 0 ? (
						<span className={styles.counter}>{current}</span>
					) : (
						countingMessage && <p className={styles.stage}>{t(countingMessage)}</p>
					)}
				</div>
			</BasePanel>
		</StateScreen>
	);
}
