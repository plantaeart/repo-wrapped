import styles from '@/features/wrapped/slides/parts/Parts.module.css';

/** One labelled figure inside StatChips; CSS shows the figure above its label. */
export function StatChip({ label, value }: { label: string; value: string }) {
	return (
		<div className={styles.chip}>
			<dt>{label}</dt>
			<dd>{value}</dd>
		</div>
	);
}
