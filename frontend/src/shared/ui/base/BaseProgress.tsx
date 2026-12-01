import { Role } from '@/shared/constants/htmlAttributes';
import styles from '@/shared/ui/base/BaseProgress.module.css';

/** A determinate progress bar: a `progressbar` named by `label`, filled `value` out of `max`. */
export function BaseProgress({ label, value, max }: { label: string; value: number; max: number }) {
	return (
		<div
			className={styles.track}
			role={Role.PROGRESSBAR}
			aria-label={label}
			aria-valuemin={0}
			aria-valuemax={max}
			aria-valuenow={value}
		>
			<div className={styles.fill} style={{ transform: `scaleX(${value / max})` }} />
		</div>
	);
}
