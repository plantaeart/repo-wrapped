import styles from '@/features/wrapped/components/PartialNotice.module.css';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function PartialNotice() {
	const t = useTranslate();
	return <p className={styles.notice}>{t('wrapped.partial')}</p>;
}
