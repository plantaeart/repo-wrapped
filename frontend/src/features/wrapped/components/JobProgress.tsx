import styles from '@/features/wrapped/components/JobProgress.module.css';
import { STAGE_COUNT, stagePosition } from '@/features/wrapped/components/jobStageProgress';
import { StateScreen } from '@/features/wrapped/components/StateScreen';
import { Role } from '@/shared/constants/htmlAttributes';
import type { JobStage } from '@/shared/enums/jobStage';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BasePanel } from '@/shared/ui/base/BasePanel';
import { BaseProgress } from '@/shared/ui/base/BaseProgress';

/** The stage a running job is in and, once it has counted something, the counter. */
export function JobProgress({ stage, current }: { stage: JobStage | undefined; current: number }) {
	const t = useTranslate();
	return (
		<StateScreen>
			<BasePanel title={t('wrapped.progressTitle')}>
				<BaseProgress
					label={t('wrapped.progressLabel')}
					value={stagePosition(stage)}
					max={STAGE_COUNT}
				/>
				<div role={Role.STATUS}>
					<p className={styles.stage}>{t(stage ? `stage.${stage}` : 'stage.connecting')}</p>
					{current > 0 && <span className={styles.counter}>{current}</span>}
				</div>
			</BasePanel>
		</StateScreen>
	);
}
