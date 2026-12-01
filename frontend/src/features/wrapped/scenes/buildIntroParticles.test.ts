import { describe, expect, it } from 'vitest';
import { buildIntroParticles } from '@/features/wrapped/scenes/buildIntroParticles';
import { introRingCenter } from '@/features/wrapped/scenes/introRingCenter';

const WIDTH = 1280;
const HEIGHT = 720;
const RADIUS = 160;
const COUNT = 90;
const SEED = 7;
const PRECISION = 6;

describe('buildIntroParticles', () => {
	it('T-RW-WEB-116 puts every target on the ring and never starts a particle on its target', () => {
		const center = introRingCenter(WIDTH, HEIGHT);
		const particles = buildIntroParticles(COUNT, WIDTH, HEIGHT, RADIUS, SEED);
		expect(particles).toHaveLength(COUNT);
		for (const { start, target } of particles) {
			expect(Math.hypot(target.x - center.x, target.y - center.y)).toBeCloseTo(RADIUS, PRECISION);
			expect(start).not.toEqual(target);
		}
	});
});
