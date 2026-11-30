import styles from '@/features/wrapped/components/JobProgress.module.css';
import type { JobStage } from '@/shared/enums/jobStage';
import { AriaLive } from '@/shared/constants/htmlAttributes';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The stage a running job is in and, once it has counted something, the counter. */
export function JobProgress({
	id,
	stage,
	current
}: {
	id: string;
	stage: JobStage | undefined;
	current: number;
}) {
	const t = useTranslate();
	return (
		<main className={styles.progress}>
			<h1>{t('wrapped.title', { id })}</h1>
			<div aria-live={AriaLive.POLITE}>
				<p>{t(stage ? `stage.${stage}` : 'stage.connecting')}</p>
				{current > 0 && <span className={styles.counter}>{current}</span>}
			</div>
		</main>
	);
}
