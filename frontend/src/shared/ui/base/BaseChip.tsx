import type { ReactNode } from 'react';
import styles from '@/shared/ui/base/BaseChip.module.css';

/** A small pill with an optional decorative icon. */
export function BaseChip({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
	return (
		<span className={styles.chip}>
			{icon && (
				<span className={styles.icon} aria-hidden>
					{icon}
				</span>
			)}
			{children}
		</span>
	);
}
