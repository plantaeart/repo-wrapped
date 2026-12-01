import type { ReactNode } from 'react';
import styles from '@/features/wrapped/slides/parts/Parts.module.css';

/** A row of StatChips: a description list. */
export function StatChips({ children }: { children: ReactNode }) {
	return <dl className={styles.chips}>{children}</dl>;
}
