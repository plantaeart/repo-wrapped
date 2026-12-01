import styles from '@/features/wrapped/slides/parts/Parts.module.css';
import { formatDateParts } from '@/shared/format/formatDateParts';

/** A date as a calendar leaf: month and year on the tab, the big day, the weekday. */
export function DateBadge({ date }: { date: string }) {
	const parts = formatDateParts(date);
	return (
		<time className={styles.leaf} dateTime={date}>
			<span className={styles.leafMonth}>{parts.monthYear}</span>
			<span className={styles.leafDay}>{parts.day}</span>
			<span className={styles.leafWeekday}>{parts.weekday}</span>
		</time>
	);
}
