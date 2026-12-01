import { RecapCard } from '@/features/wrapped/slides/parts/RecapCard';
import styles from '@/features/wrapped/slides/parts/RecapGrid.module.css';
import type { RecapEntry } from '@/features/wrapped/slides/recapEntry';

/** The recap cards in story order, two to a row in a narrow area and three in a wide one. */
export function RecapGrid({ entries, label }: { entries: readonly RecapEntry[]; label: string }) {
	return (
		<div className={styles.area}>
			<ul className={styles.grid} aria-label={label}>
				{entries.map((entry, index) => (
					<RecapCard key={entry.label} entry={entry} index={index} />
				))}
			</ul>
		</div>
	);
}
