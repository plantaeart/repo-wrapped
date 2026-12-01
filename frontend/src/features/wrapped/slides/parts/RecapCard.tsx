import styles from '@/features/wrapped/slides/parts/RecapGrid.module.css';
import type { RecapEntry } from '@/features/wrapped/slides/recapEntry';
import { BaseIcon } from '@/shared/ui/base/BaseIcon';
import { CSS_INDEX, cssVariable } from '@/shared/ui/cssVariable';

/** One recap card: the icon on top, the value that sums a slide up, and what it is below. */
export function RecapCard({ entry, index }: { entry: RecapEntry; index: number }) {
	return (
		<li className={styles.card} style={cssVariable(CSS_INDEX, index)}>
			<span className={styles.icon} aria-hidden>
				<BaseIcon name={entry.icon} />
			</span>
			<span className={styles.value}>{entry.value}</span>
			<span className={styles.label}>{entry.label}</span>
		</li>
	);
}
