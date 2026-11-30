import type { ContributorsResponse } from '@/shared/api/contributorsResponseSchema';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BasePanel } from '@/shared/ui/base/BasePanel';

export function RepoSummaryPanel({ repo }: { repo: ContributorsResponse['repo'] }) {
	const t = useTranslate();
	return (
		<BasePanel title={t('home.repoName', { owner: repo.ref.owner, name: repo.ref.name })}>
			<p>{repo.description}</p>
		</BasePanel>
	);
}
