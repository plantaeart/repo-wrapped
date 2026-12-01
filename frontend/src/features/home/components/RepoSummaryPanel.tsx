import { RepoName } from '@/features/home/components/RepoName';
import styles from '@/features/home/components/RepoSummaryPanel.module.css';
import type { ContributorsResponse } from '@/shared/api/contributorsResponseSchema';
import { BasePanel } from '@/shared/ui/base/BasePanel';

/** The loaded repository: a panel that fits its name, centered. */
export function RepoSummaryPanel({ repo }: { repo: ContributorsResponse['repo'] }) {
	const { owner, name } = repo.ref;
	return (
		<div className={styles.fit}>
			<BasePanel>
				<RepoName key={owner + name} owner={owner} name={name} />
			</BasePanel>
		</div>
	);
}
