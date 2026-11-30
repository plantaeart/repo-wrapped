import styles from '@/features/wrapped/components/PartialNotice.module.css';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BaseChip } from '@/shared/ui/base/BaseChip';

export function PartialNotice() {
	const t = useTranslate();
	return (
		<div className={styles.notice}>
			<BaseChip>{t('wrapped.partial')}</BaseChip>
		</div>
	);
}
