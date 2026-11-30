import { useId, type ReactNode } from 'react';
import styles from '@/shared/ui/base/BasePanel.module.css';

/** A glass surface; with a title it is a region named by it. */
export function BasePanel({ title, children }: { title?: string; children: ReactNode }) {
	const titleId = useId();
	if (title === undefined) return <div className={styles.panel}>{children}</div>;
	return (
		<section className={styles.panel} aria-labelledby={titleId}>
			<h2 id={titleId} className={styles.title}>
				{title}
			</h2>
			{children}
		</section>
	);
}
