import styles from '@/features/home/components/HeroStat.module.css';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The count is the number of highlight kinds the product has, so it cannot drift. */
export function HeroStat() {
	const t = useTranslate();
	return (
		<p className={styles.stat}>
			{t('home.hero.stat', { count: Object.keys(HighlightKind).length })}
		</p>
	);
}
