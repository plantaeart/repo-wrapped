import { Role } from '@/shared/constants/htmlAttributes';
import styles from '@/shared/ui/base/BaseProgress.module.css';
import { AnimationState } from '@/shared/ui/animationState';
import { useDocumentVisibility } from '@/shared/ui/useDocumentVisibility';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

/** A `progressbar` named by `label`: filled `value` out of `max`, or, with no value, an indeterminate looping wave (still on reduced motion, paused while the tab is hidden). */
export function BaseProgress({
	label,
	value,
	max
}: { label: string } & ({ value: number; max: number } | { value?: undefined; max?: undefined })) {
	const reduced = useReducedMotion();
	const visible = useDocumentVisibility();
	if (value === undefined)
		return (
			<div
				className={styles.track}
				role={Role.PROGRESSBAR}
				aria-label={label}
				data-animation={
					reduced ? AnimationState.STILL : visible ? AnimationState.RUNNING : AnimationState.PAUSED
				}
			>
				<div className={styles.wave} />
			</div>
		);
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
