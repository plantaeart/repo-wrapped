import { describe, expect, it } from 'vitest';
import { buildClockNumerals } from '@/features/wrapped/scenes/buildClockNumerals';

const HOURS = 24;
const PEAK_HOUR = 22;

describe('buildClockNumerals', () => {
	it('T-RW-WEB-127 gives 24 numerals at equal angles, quarter hours major and only the peak flagged', () => {
		const numerals = buildClockNumerals(PEAK_HOUR);
		expect(numerals).toHaveLength(HOURS);
		const step = (Math.PI * 2) / HOURS;
		numerals.forEach((numeral, hour) => {
			expect(numeral.hour).toBe(hour);
			expect(numeral.angle).toBeCloseTo(hour * step);
		});
		expect(numerals.filter((numeral) => numeral.major).map((numeral) => numeral.hour)).toEqual([
			0, 6, 12, 18
		]);
		expect(numerals.filter((numeral) => numeral.peak).map((numeral) => numeral.hour)).toEqual([
			PEAK_HOUR
		]);
	});
});
