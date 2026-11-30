import styles from '@/features/wrapped/components/ProgressBars.module.css';
import { AriaCurrent } from '@/shared/constants/htmlAttributes';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** One segment per slide: past ones full, the current one filled to `progress` (0 to 1), the rest empty. */
export function ProgressBars({
	count,
	index,
	progress
}: {
	count: number;
	index: number;
	progress: number;
}) {
	const t = useTranslate();
	const fill = (segment: number) => (segment < index ? 1 : segment === index ? progress : 0);
	return (
		<ol className={styles.bars} aria-label={t('player.progress')}>
			{Array.from({ length: count }, (_, segment) => (
				<li
					key={segment}
					className={styles.segment}
					aria-label={t('player.segment', { n: segment + 1, total: count })}
					aria-current={segment === index ? AriaCurrent.STEP : undefined}
				>
					<span className={styles.fill} style={{ transform: `scaleX(${fill(segment)})` }} />
				</li>
			))}
		</ol>
	);
}
