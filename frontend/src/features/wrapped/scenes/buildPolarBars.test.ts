import { describe, expect, it } from 'vitest';
import { buildPolarBars } from '@/features/wrapped/scenes/buildPolarBars';

const HOURS = 24;
const INNER = 40;
const MAX_LENGTH = 100;
const PEAK_HOUR = 22;

describe('buildPolarBars', () => {
	const hours = Array.from({ length: HOURS }, (_, hour) => (hour === PEAK_HOUR ? 50 : hour));
	const bars = buildPolarBars(hours, PEAK_HOUR, INNER, MAX_LENGTH);

	it('T-RW-WEB-122 gives 24 bars at equal angles, proportional lengths and one peak', () => {
		expect(bars).toHaveLength(HOURS);
		const step = (Math.PI * 2) / HOURS;
		bars.forEach((bar, hour) => {
			expect(bar.hour).toBe(hour);
			expect(bar.angle).toBeCloseTo(hour * step);
			expect(bar.length).toBeCloseTo(((hours[hour] ?? 0) / 50) * MAX_LENGTH);
		});
		expect(bars.filter((bar) => bar.peak).map((bar) => bar.hour)).toEqual([PEAK_HOUR]);
		expect(bars[PEAK_HOUR]?.length).toBe(MAX_LENGTH);
	});

	it('gives zero lengths when nothing was committed', () => {
		const empty = buildPolarBars(
			Array.from({ length: HOURS }, () => 0),
			0,
			INNER,
			MAX_LENGTH
		);
		expect(empty.every((bar) => bar.length === 0)).toBe(true);
		expect(empty.filter((bar) => bar.peak)).toHaveLength(1);
	});
});
