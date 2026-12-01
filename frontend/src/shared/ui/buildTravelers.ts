import { GRAPH_TRAVELER_COUNT, GRAPH_TRIP_DURATIONS_S } from '@/shared/constants/graph';
import type { GitGraph } from '@/shared/ui/gitGraph';
import type { Traveler } from '@/shared/ui/traveler';
import { seededRandom } from '@/shared/ui/seededRandom';

/**
 * One dot per trip along a branch. The delay is negative: the trip is already under way when the page
 * opens, at its own point, so every dot is visible at once instead of appearing one by one.
 */
export function buildTravelers(graph: GitGraph, seed: number): Traveler[] {
	const random = seededRandom(seed);
	return Array.from({ length: GRAPH_TRAVELER_COUNT }, (_, index) => {
		const branch = graph.branches[index % graph.branches.length] ?? [];
		const duration = GRAPH_TRIP_DURATIONS_S[index % GRAPH_TRIP_DURATIONS_S.length] ?? 1;
		return {
			xs: branch.map(([x]) => x),
			ys: branch.map(([, y]) => y),
			duration,
			delay: -random() * duration
		};
	});
}
