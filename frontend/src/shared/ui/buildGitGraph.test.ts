import { describe, expect, it } from 'vitest';
import { buildGitGraph } from '@/shared/ui/buildGitGraph';

describe('buildGitGraph', () => {
	it('T-RW-WEB-075 gives the same graph for the same input, with every commit on a branch', () => {
		const graph = buildGitGraph(600, 400, 7);
		expect(buildGitGraph(600, 400, 7)).toEqual(graph);
		expect(buildGitGraph(600, 400, 8)).not.toEqual(graph);
		expect(graph.commits.length).toBeGreaterThan(0);
		for (const commit of graph.commits) {
			expect(graph.branches[commit.branch]).toContainEqual([commit.x, commit.y]);
		}
	});
});
