import { describe, expect, it } from 'vitest';
import {
	GRAPH_HEIGHT,
	GRAPH_LOOP_S,
	GRAPH_SEED,
	GRAPH_TRAVELER_COUNT,
	GRAPH_WIDTH
} from '@/shared/constants/graph';
import { buildGitGraph } from '@/shared/ui/buildGitGraph';
import { buildTravelers } from '@/shared/ui/buildTravelers';

describe('buildTravelers', () => {
	it('T-RW-WEB-097 starts every trip under way, in different phases, with durations that divide the loop', () => {
		const graph = buildGitGraph(GRAPH_WIDTH, GRAPH_HEIGHT, GRAPH_SEED);
		const travelers = buildTravelers(graph, GRAPH_SEED);
		expect(travelers).toHaveLength(GRAPH_TRAVELER_COUNT);
		for (const traveler of travelers) {
			expect(traveler.delay).toBeLessThan(0);
			expect(traveler.delay).toBeGreaterThan(-traveler.duration);
			expect(GRAPH_LOOP_S % traveler.duration).toBe(0);
		}
		expect(new Set(travelers.map((traveler) => traveler.delay / traveler.duration)).size).toBe(
			travelers.length
		);
	});
});
