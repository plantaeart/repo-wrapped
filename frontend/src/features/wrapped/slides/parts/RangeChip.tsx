import styles from '@/features/wrapped/slides/parts/Parts.module.css';
import { RANGE_ARROW } from '@/shared/constants/format';
import { formatDate } from '@/shared/format/formatDate';

/** The first and the last day of a span, joined by an arrow. */
export function RangeChip({ start, end }: { start: string; end: string }) {
	return (
		<p className={styles.range}>
			<time dateTime={start}>{formatDate(start)}</time>
			<span aria-hidden>{RANGE_ARROW}</span>
			<time dateTime={end}>{formatDate(end)}</time>
		</p>
	);
}
