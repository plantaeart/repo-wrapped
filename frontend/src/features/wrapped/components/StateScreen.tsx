import type { ReactNode } from 'react';
import styles from '@/features/wrapped/components/StateScreen.module.css';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { GitGraphBackground } from '@/shared/ui/GitGraphBackground';

/** The page of a job that is running or has failed: the product name over the animated background. */
export function StateScreen({ children }: { children: ReactNode }) {
	const t = useTranslate();
	return (
		<main className={styles.screen}>
			<GitGraphBackground />
			<div className={styles.content}>
				<h1 className={styles.brand}>{t('home.title')}</h1>
				{children}
			</div>
		</main>
	);
}
