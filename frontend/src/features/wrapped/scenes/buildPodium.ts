import type { PodiumColumn } from '@/features/wrapped/scenes/PodiumColumn';
import type { components } from '@/shared/api/schema';

const SLOTS: readonly PodiumColumn['slot'][] = [0, -1, 1];

/** The podium columns of the top contributors: the first three by commits, the winner tallest and centered. */
export function buildPodium(
	top: readonly components['schemas']['RankedContributor'][] = []
): PodiumColumn[] {
	const ranked = [...top].sort((a, b) => b.commits - a.commits).slice(0, SLOTS.length);
	const most = ranked[0]?.commits ?? 0;
	return SLOTS.flatMap((slot, index) => {
		const contributor = ranked[index];
		return contributor
			? [
					{
						rank: index + 1,
						slot,
						height: most > 0 ? contributor.commits / most : 0,
						name: contributor.name,
						login: contributor.login,
						commits: contributor.commits
					}
				]
			: [];
	});
}
