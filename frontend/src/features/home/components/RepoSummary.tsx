import styles from '@/features/home/components/RepoSummary.module.css';
import type { ContributorsResponse } from '@/shared/api/contributorsResponseSchema';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function RepoSummary({ repo }: { repo: ContributorsResponse['repo'] }) {
	const t = useTranslate();
	return (
		<section className={styles.summary}>
			<h2 className={styles.name}>
				{t('home.repoName', { owner: repo.ref.owner, name: repo.ref.name })}
			</h2>
			<p className={styles.description}>{repo.description}</p>
		</section>
	);
}
