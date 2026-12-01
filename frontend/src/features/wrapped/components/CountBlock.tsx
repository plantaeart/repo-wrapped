import styles from '@/features/wrapped/components/JobProgress.module.css';
import { FULL_PERCENT } from '@/shared/constants/period';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BaseProgress } from '@/shared/ui/base/BaseProgress';
import { useSmoothNumber } from '@/shared/ui/useSmoothNumber';

/** The count bar, its `current / total` and its percentage, easing toward the latest count; the parent keys it by stage so a new stage starts again at its first reported count. */
export function CountBlock({ current, total }: { current: number; total: number }) {
	const t = useTranslate();
	const shown = Math.floor(useSmoothNumber(Math.min(current, total)));
	return (
		<>
			<BaseProgress label={t('wrapped.countLabel')} value={shown} max={total} />
			<p className={styles.count}>
				<span>
					{t('wrapped.count', { current: formatNumber(shown), total: formatNumber(total) })}
				</span>
				<span className={styles.counter}>
					{t('wrapped.countPercent', { value: Math.floor((shown / total) * FULL_PERCENT) })}
				</span>
			</p>
		</>
	);
}
