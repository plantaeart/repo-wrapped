import styles from '@/features/wrapped/slides/SlideText.module.css';

/** One labelled figure inside a `<dl className={styles.stats}>`; CSS shows the figure above its label. */
export function Stat({ label, value }: { label: string; value: string }) {
	return (
		<div className={styles.stat}>
			<dt>{label}</dt>
			<dd>{value}</dd>
		</div>
	);
}
