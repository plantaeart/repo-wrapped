import { describe, expect, it } from 'vitest';
import { FLAME_MAX, FLAME_MIN, flameHeight } from '@/features/wrapped/scenes/flameHeight';

const STREAKS = [0, 1, 2, 5, 10, 30, 100, 365, 10000];

describe('flameHeight', () => {
	it('T-RW-WEB-121 never decreases as the streak grows and stays within its bounds', () => {
		let previous = -1;
		for (const days of STREAKS) {
			const height = flameHeight(days);
			expect(height).toBeGreaterThanOrEqual(previous);
			expect(height).toBeGreaterThanOrEqual(FLAME_MIN);
			expect(height).toBeLessThanOrEqual(FLAME_MAX);
			previous = height;
		}
		expect(flameHeight(STREAKS.at(-1) ?? 0)).toBeGreaterThan(flameHeight(1));
	});
});
