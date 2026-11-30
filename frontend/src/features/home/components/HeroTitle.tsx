import styles from '@/features/home/components/HeroTitle.module.css';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function HeroTitle() {
	const t = useTranslate();
	return (
		<>
			<h1 className={styles.title}>
				{t('home.hero.lead')} <span className={styles.accent}>{t('home.hero.accent')}</span>
			</h1>
			<p className={styles.tagline}>{t('home.hero.tagline')}</p>
		</>
	);
}
