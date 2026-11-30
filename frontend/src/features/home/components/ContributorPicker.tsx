import { useId, useState } from 'react';
import { ContributorRow } from '@/features/home/components/ContributorRow';
import styles from '@/features/home/components/ContributorPicker.module.css';
import { ProblemMessage } from '@/features/home/components/ProblemMessage';
import { useStartWrapped } from '@/features/home/hooks/useStartWrapped';
import type { ContributorsResponse } from '@/shared/api/contributorsResponseSchema';
import { AriaLive, ButtonType, InputType, Role } from '@/shared/constants/htmlAttributes';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The login of the "whole repository" choice: an empty login starts a global job. */
const GLOBAL_LOGIN = '';

export function ContributorPicker({
	repoUrl,
	contributors
}: {
	repoUrl: string;
	contributors: ContributorsResponse['contributors'];
}) {
	const t = useTranslate();
	const groupName = useId();
	const [login, setLogin] = useState(GLOBAL_LOGIN);
	const [search, setSearch] = useState('');
	const start = useStartWrapped(repoUrl);

	const needle = search.trim().toLowerCase();
	const shown = contributors.filter(
		(c) => c.login.toLowerCase().includes(needle) || c.displayName.toLowerCase().includes(needle)
	);

	return (
		<fieldset className={styles.picker}>
			<legend>{t('home.pickerTitle')}</legend>
			<label>
				{t('home.searchLabel')}
				<input
					type={InputType.SEARCH}
					placeholder={t('home.searchPlaceholder')}
					value={search}
					onChange={(event) => setSearch(event.target.value)}
				/>
			</label>
			<div role={Role.RADIOGROUP} aria-label={t('home.pickerTitle')} className={styles.list}>
				<label className={styles.global}>
					<input
						type={InputType.RADIO}
						name={groupName}
						checked={login === GLOBAL_LOGIN}
						onChange={() => setLogin(GLOBAL_LOGIN)}
					/>
					{t('home.global')}
				</label>
				{shown.map((contributor) => (
					<ContributorRow
						key={contributor.id}
						contributor={contributor}
						groupName={groupName}
						checked={login === contributor.login}
						onChoose={setLogin}
					/>
				))}
			</div>
			<div aria-live={AriaLive.POLITE}>{start.error && <ProblemMessage error={start.error} />}</div>
			<button
				type={ButtonType.BUTTON}
				disabled={start.isPending}
				onClick={() => start.mutate(login)}
			>
				{start.isPending ? t('home.starting') : t('home.start')}
			</button>
		</fieldset>
	);
}
