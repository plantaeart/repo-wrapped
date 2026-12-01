import { describe, expect, it } from 'vitest';
import {
	BRAKE_SECONDS,
	REST_SPEED,
	speedProfile,
	warpDistance
} from '@/features/wrapped/scenes/speedProfile';

const STEPS = 400;
const SPAN = 4;

describe('speedProfile', () => {
	it('T-RW-WEB-126 starts at full speed, never increases and rests from the brake time on', () => {
		expect(speedProfile(0)).toBe(1);
		let previous = speedProfile(0);
		for (let step = 1; step <= STEPS; step += 1) {
			const speed = speedProfile((step / STEPS) * SPAN);
			expect(speed).toBeLessThanOrEqual(previous);
			previous = speed;
		}
		expect(speedProfile(BRAKE_SECONDS)).toBe(REST_SPEED);
		expect(speedProfile(SPAN)).toBe(REST_SPEED);
	});

	it('measures the distance as the area under the speed', () => {
		expect(warpDistance(0)).toBe(0);
		expect(warpDistance(BRAKE_SECONDS + 1) - warpDistance(BRAKE_SECONDS)).toBeCloseTo(REST_SPEED);
		const step = 1e-4;
		expect((warpDistance(1 + step) - warpDistance(1)) / step).toBeCloseTo(speedProfile(1), 3);
	});
});
