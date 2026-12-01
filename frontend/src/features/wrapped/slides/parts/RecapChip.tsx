import styles from '@/features/wrapped/slides/parts/Parts.module.css';
import { CSS_INDEX, cssVariable } from '@/shared/ui/cssVariable';
import type { RecapEntry } from '@/features/wrapped/slides/recapEntry';
import { BaseIcon } from '@/shared/ui/base/BaseIcon';

/** One recap line: the icon, the value that sums a slide up and what it is. */
export function RecapChip({ entry, index }: { entry: RecapEntry; index: number }) {
	return (
		<li className={styles.recap} style={cssVariable(CSS_INDEX, index)}>
			<span className={styles.recapIcon} aria-hidden>
				<BaseIcon name={entry.icon} />
			</span>
			<span className={styles.recapText}>
				<span className={styles.recapValue}>{entry.value}</span>
				<span className={styles.recapLabel}>{entry.label}</span>
			</span>
		</li>
	);
}
