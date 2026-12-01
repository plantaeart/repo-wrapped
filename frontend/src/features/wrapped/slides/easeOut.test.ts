import { describe, expect, it } from 'vitest';
import { easeOut } from '@/features/wrapped/slides/easeOut';

describe('easeOut', () => {
	it('T-RW-WEB-105 starts at 0, ends at 1, never decreases and is ahead of linear at the middle', () => {
		const samples = Array.from({ length: 101 }, (_, step) => easeOut(step / 100));
		expect(samples[0]).toBe(0);
		expect(samples[100]).toBe(1);
		expect(samples.every((value, index) => index === 0 || value >= (samples[index - 1] ?? 0))).toBe(
			true
		);
		expect(easeOut(0.5)).toBeGreaterThan(0.5);
	});
});
