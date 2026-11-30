import { useQuery } from '@tanstack/react-query';
import { getContributors } from '@/shared/api/getContributors';

/** Loads the contributors of `repoUrl`; idle until a URL is submitted. Problems are final, never retried. */
export function useContributors(repoUrl: string | undefined) {
	return useQuery({
		queryKey: ['contributors', repoUrl],
		queryFn: () => getContributors(repoUrl ?? ''),
		enabled: repoUrl !== undefined,
		retry: false
	});
}
