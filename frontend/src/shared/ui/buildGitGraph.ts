import {
	GRAPH_BRANCH_COUNT,
	GRAPH_COMMIT_CHANCE,
	GRAPH_STEP,
	GRAPH_WOBBLE
} from '@/shared/constants/graph';
import type { GitGraph } from '@/shared/ui/gitGraph';
import { seededRandom } from '@/shared/ui/seededRandom';

const HALF = 0.5;

/** The same width, height and seed always give the same graph: branches across the width, commits on their vertices. */
export function buildGitGraph(width: number, height: number, seed: number): GitGraph {
	const random = seededRandom(seed);
	const steps = Math.ceil(width / GRAPH_STEP);
	const branches = Array.from({ length: GRAPH_BRANCH_COUNT }, (_, lane) => {
		const laneY = (height * (lane + 1)) / (GRAPH_BRANCH_COUNT + 1);
		return Array.from({ length: steps + 1 }, (_step, step): readonly [number, number] => [
			Math.min(step * GRAPH_STEP, width),
			laneY + (random() - HALF) * GRAPH_WOBBLE
		]);
	});
	const commits = branches.flatMap((branch, index) =>
		branch.filter(() => random() < GRAPH_COMMIT_CHANCE).map(([x, y]) => ({ branch: index, x, y }))
	);
	return { branches, commits };
}
