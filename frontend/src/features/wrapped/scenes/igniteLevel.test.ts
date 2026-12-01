import { describe, expect, it } from 'vitest';
import { igniteLevel } from '@/features/wrapped/scenes/igniteLevel';

const STEP = 0.01;
const END = 5;
const EDGE_RATIO = 0.1;

describe('igniteLevel', () => {
	it('T-RW-WEB-146 goes from 0 to 1 without ever decreasing, with no sudden start or stop', () => {
		const levels = Array.from({ length: Math.round(END / STEP) + 1 }, (_, i) =>
			igniteLevel(i * STEP)
		);
		const steps = levels.slice(1).map((level, i) => level - (levels[i] ?? 0));
		expect(levels[0]).toBe(0);
		expect(levels.at(-1)).toBe(1);
		expect(Math.min(...steps)).toBeGreaterThanOrEqual(0);
		const biggest = Math.max(...steps);
		const first = steps.find((step) => step > 0) ?? 1;
		const last = [...steps].reverse().find((step) => step > 0) ?? 1;
		expect(first).toBeLessThan(biggest * EDGE_RATIO);
		expect(last).toBeLessThan(biggest * EDGE_RATIO);
	});
});
