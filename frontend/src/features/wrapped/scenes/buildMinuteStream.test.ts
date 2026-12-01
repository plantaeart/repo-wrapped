import { describe, expect, it } from 'vitest';
import { buildMinuteStream } from '@/features/wrapped/scenes/buildMinuteStream';

const MEDIAN = 240;
const COUNT = 14;
const SEED = 9;
const SMALL_MEDIAN = 5;

describe('buildMinuteStream', () => {
	it('T-RW-WEB-141 repeats for a seed, rises strictly and ends exactly on the median', () => {
		const stream = buildMinuteStream(MEDIAN, COUNT, SEED);
		expect(stream).toHaveLength(COUNT);
		expect(buildMinuteStream(MEDIAN, COUNT, SEED)).toEqual(stream);
		const values = stream.map(({ value }) => value);
		for (let index = 1; index < values.length; index += 1) {
			expect(values[index]).toBeGreaterThan(values[index - 1] ?? 0);
		}
		expect(Math.max(...values)).toBe(MEDIAN);
		expect(values.at(-1)).toBe(MEDIAN);
		expect(values.every(Number.isInteger)).toBe(true);
	});

	it('has fewer counters than asked for a small median, and none without one', () => {
		expect(buildMinuteStream(SMALL_MEDIAN, COUNT, SEED).map(({ value }) => value)).toEqual([
			1, 2, 3, 4, 5
		]);
		expect(buildMinuteStream(0, COUNT, SEED)).toEqual([]);
	});
});
