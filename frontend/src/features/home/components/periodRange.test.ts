import { describe, expect, it } from 'vitest';
import { defaultPeriodChoice } from '@/features/home/components/defaultPeriodChoice';
import { PeriodMode } from '@/features/home/components/periodMode';
import { periodRange } from '@/features/home/components/periodRange';
import { periodYears } from '@/features/home/components/periodYears';

const TODAY = '2025-06-15';
const choice = (patch: Partial<ReturnType<typeof defaultPeriodChoice>>) => ({
	...defaultPeriodChoice(TODAY),
	...patch
});

describe('periodRange', () => {
	it('T-RW-WEB-200 expands all time, a past year and a past month to their first and last days', () => {
		expect(periodRange(choice({}), TODAY)).toEqual({});
		expect(periodRange(choice({ mode: PeriodMode.YEAR, year: '2023' }), TODAY)).toEqual({
			from: '2023-01-01',
			to: '2023-12-31'
		});
		expect(periodRange(choice({ mode: PeriodMode.MONTH, month: '2024-02' }), TODAY)).toEqual({
			from: '2024-02-01',
			to: '2024-02-29'
		});
		expect(periodRange(choice({ mode: PeriodMode.MONTH, month: '2023-12' }), TODAY)).toEqual({
			from: '2023-12-01',
			to: '2023-12-31'
		});
	});

	it('T-RW-WEB-201 keeps each bound of a custom range and leaves an empty one open', () => {
		const custom = { mode: PeriodMode.CUSTOM };
		expect(periodRange(choice({ ...custom, from: '2024-01-05', to: '2024-03-01' }), TODAY)).toEqual(
			{
				from: '2024-01-05',
				to: '2024-03-01'
			}
		);
		expect(periodRange(choice({ ...custom, from: '2024-01-05' }), TODAY)).toEqual({
			from: '2024-01-05'
		});
		expect(periodRange(choice({ ...custom, to: '2024-03-01' }), TODAY)).toEqual({
			to: '2024-03-01'
		});
		expect(periodRange(choice(custom), TODAY)).toEqual({});
	});

	it('T-RW-WEB-202 never ends after today: the current year and month and a future end are clamped', () => {
		expect(periodRange(choice({ mode: PeriodMode.YEAR, year: '2025' }), TODAY)).toEqual({
			from: '2025-01-01',
			to: TODAY
		});
		expect(periodRange(choice({ mode: PeriodMode.MONTH, month: '2025-06' }), TODAY)).toEqual({
			from: '2025-06-01',
			to: TODAY
		});
		expect(
			periodRange(choice({ mode: PeriodMode.CUSTOM, from: '2025-01-01', to: '2030-01-01' }), TODAY)
		).toEqual({ from: '2025-01-01', to: TODAY });
	});

	it('T-RW-WEB-203 rejects a start after the end, a start in the future and a missing month', () => {
		const custom = { mode: PeriodMode.CUSTOM };
		expect(
			periodRange(choice({ ...custom, from: '2024-05-02', to: '2024-05-01' }), TODAY)
		).toBeUndefined();
		expect(periodRange(choice({ ...custom, from: '2026-01-01' }), TODAY)).toBeUndefined();
		expect(periodRange(choice({ mode: PeriodMode.MONTH, month: '' }), TODAY)).toBeUndefined();
	});

	it('T-RW-WEB-232 rejects a custom bound before 1970-01-01 and accepts that day', () => {
		const custom = { mode: PeriodMode.CUSTOM };
		expect(periodRange(choice({ ...custom, from: '0001-01-01' }), TODAY)).toBeUndefined();
		expect(periodRange(choice({ ...custom, to: '1969-12-31' }), TODAY)).toBeUndefined();
		expect(periodRange(choice({ ...custom, from: '1970-01-01' }), TODAY)).toEqual({
			from: '1970-01-01'
		});
	});

	it('T-RW-WEB-204 lists the years from the current one back to the creation year, or a fixed span', () => {
		expect(periodYears(TODAY, '2023-04-01T00:00:00Z')).toEqual(['2025', '2024', '2023']);
		expect(periodYears(TODAY, '2025-01-01T00:00:00Z')).toEqual(['2025']);
		const unknown = periodYears(TODAY, undefined);
		expect(unknown[0]).toBe('2025');
		expect(unknown.length).toBeGreaterThan(1);
	});
});
