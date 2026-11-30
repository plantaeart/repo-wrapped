import styles from '@/features/home/components/ContributorRow.module.css';
import type { ContributorsResponse } from '@/shared/api/contributorsResponseSchema';
import { InputType } from '@/shared/constants/htmlAttributes';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function ContributorRow({
	contributor,
	checked,
	onChoose,
	groupName
}: {
	contributor: ContributorsResponse['contributors'][number];
	checked: boolean;
	onChoose: (login: string) => void;
	groupName: string;
}) {
	const t = useTranslate();
	return (
		<label className={styles.row}>
			<input
				type={InputType.RADIO}
				name={groupName}
				checked={checked}
				onChange={() => onChoose(contributor.login)}
			/>
			<img
				className={styles.avatar}
				src={contributor.avatarUrl}
				alt={t('home.avatarAlt', { login: contributor.login })}
			/>
			<span>
				{t('home.contributorName', { name: contributor.displayName, login: contributor.login })}
			</span>
			<span className={styles.commits}>{t('home.commits', { count: contributor.commits })}</span>
		</label>
	);
}
