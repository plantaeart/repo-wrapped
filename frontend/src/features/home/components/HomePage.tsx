import { HomeForm } from '@/features/home/components/HomeForm';
import styles from '@/features/home/components/HomePage.module.css';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function HomePage() {
	const t = useTranslate();
	return (
		<main className={styles.page}>
			<h1 className={styles.title}>{t('home.title')}</h1>
			<p className={styles.tagline}>{t('home.tagline')}</p>
			<HomeForm />
		</main>
	);
}
