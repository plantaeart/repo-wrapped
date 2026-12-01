import styles from '@/features/wrapped/slides/parts/Parts.module.css';
import { useCountUp } from '@/features/wrapped/slides/useCountUp';
import { COUNT_UP_MS, SPEED_COUNT_UP_MS } from '@/shared/constants/story';
import { formatNumber } from '@/shared/format/formatNumber';
import { joinTokens } from '@/shared/ui/base/joinTokens';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

/** The headline figure of a slide, counting up, then its unit. `speed` makes it arrive skewed and braking. */
export function HeroNumber({
	value,
	unit,
	speed = false
}: {
	value: number;
	unit?: string | undefined;
	speed?: boolean;
}) {
	const reduced = useReducedMotion();
	const shown = useCountUp(value, speed ? SPEED_COUNT_UP_MS : COUNT_UP_MS);
	return (
		<p className={styles.hero}>
			<span className={joinTokens(styles.figure, speed && !reduced && styles.speed)}>
				{formatNumber(shown)}
			</span>
			{unit && <span className={styles.unit}>{unit}</span>}
		</p>
	);
}
