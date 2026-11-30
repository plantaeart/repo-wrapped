import { useMemo } from 'react';
import { ContributorAvatar } from '@/features/home/components/ContributorAvatar';
import type { ContributorsResponse } from '@/shared/api/contributorsResponseSchema';
import { useTranslate } from '@/shared/i18n/useTranslate';
import type { BaseSelectOption } from '@/shared/ui/base/BaseSelectOption';
import { BaseSelect } from '@/shared/ui/base/BaseSelect';

/** The login of the "whole repository" choice: an empty login starts a global job. */
export const GLOBAL_LOGIN = '';

/** The whole repository, then each contributor with avatar and commit count; disabled until the contributors are loaded. */
export function ContributorSelect({
	contributors,
	login,
	onChange
}: {
	contributors: ContributorsResponse['contributors'] | undefined;
	login: string;
	onChange: (login: string) => void;
}) {
	const t = useTranslate();
	const options = useMemo<BaseSelectOption[]>(
		() =>
			contributors === undefined
				? []
				: [
						{ value: GLOBAL_LOGIN, label: t('home.global') },
						...contributors.map((c) => ({
							value: c.login,
							label: t('home.contributorName', { name: c.displayName, login: c.login }),
							description: t('home.commits', { count: c.commits }),
							leading: <ContributorAvatar url={c.avatarUrl} />
						}))
					],
		[contributors, t]
	);
	return (
		<BaseSelect
			options={options}
			value={login}
			onChange={onChange}
			label={t('home.contributorLabel')}
			placeholder={t('home.selectPlaceholder')}
			searchLabel={t('home.searchLabel')}
			emptyText={t('home.noMatch')}
			searchable
			disabled={contributors === undefined}
		/>
	);
}
