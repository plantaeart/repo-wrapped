import styles from '@/features/home/components/HeroPills.module.css';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BaseIcon } from '@/shared/ui/base/BaseIcon';
import { IconName } from '@/shared/ui/base/iconName';
import { BaseChip } from '@/shared/ui/base/BaseChip';

export function HeroPills() {
	const t = useTranslate();
	return (
		<div className={styles.pills}>
			<BaseChip icon={<BaseIcon name={IconName.FLAME} />}>{t('home.pills.streak')}</BaseChip>
			<BaseChip icon={<BaseIcon name={IconName.CALENDAR} />}>{t('home.pills.busiest')}</BaseChip>
			<BaseChip icon={<BaseIcon name={IconName.MOON} />}>{t('home.pills.chronotype')}</BaseChip>
		</div>
	);
}
