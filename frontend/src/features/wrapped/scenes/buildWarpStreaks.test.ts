import { describe, expect, it } from 'vitest';
import { buildWarpStreaks } from '@/features/wrapped/scenes/buildWarpStreaks';

const COUNT = 180;
const SEED = 5;

describe('buildWarpStreaks', () => {
	it('T-RW-WEB-124 repeats for a seed and gives every streak its own angle', () => {
		const streaks = buildWarpStreaks(COUNT, SEED);
		expect(streaks).toHaveLength(COUNT);
		expect(buildWarpStreaks(COUNT, SEED)).toEqual(streaks);
		expect(new Set(streaks.map(({ angle }) => angle)).size).toBe(COUNT);
	});
});
