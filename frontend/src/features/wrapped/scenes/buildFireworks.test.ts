import { describe, expect, it } from 'vitest';
import { buildFireworks } from '@/features/wrapped/scenes/buildFireworks';

const WIDTH = 1280;
const HEIGHT = 720;
const SEED = 11;
const PRECISION = 9;

describe('buildFireworks', () => {
	it('T-RW-WEB-118 repeats for a seed and spaces the sparks of a burst at equal angles', () => {
		const bursts = buildFireworks(WIDTH, HEIGHT, SEED);
		expect(buildFireworks(WIDTH, HEIGHT, SEED)).toEqual(bursts);
		for (const { sparks } of bursts) {
			const step = (Math.PI * 2) / sparks.length;
			sparks.forEach((spark, index) => {
				expect(spark.angle - (sparks[0]?.angle ?? 0)).toBeCloseTo(index * step, PRECISION);
			});
		}
	});
});
