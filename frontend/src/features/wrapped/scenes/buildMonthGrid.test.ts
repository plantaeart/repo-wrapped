import { describe, expect, it } from 'vitest';
import { buildMonthGrid } from '@/features/wrapped/scenes/buildMonthGrid';

const TUESDAY = 1;
const SEPTEMBER = 8;
const SEPTEMBER_DAYS = 30;
const BUSIEST_DAY = 28;
const LAST_ROW = 4;

describe('buildMonthGrid', () => {
	it('T-RW-WEB-120 lays out the real month with only the busiest day selected', () => {
		const grid = buildMonthGrid('2026-09-28T00:00:00Z');
		expect(grid.monthIndex).toBe(SEPTEMBER);
		expect(grid.cells).toHaveLength(SEPTEMBER_DAYS);
		expect(grid.cells[0]).toMatchObject({ day: 1, column: TUESDAY, row: 0 });
		expect(grid.cells.filter((cell) => cell.selected).map((cell) => cell.day)).toEqual([
			BUSIEST_DAY
		]);
		expect(grid.cells.at(-1)?.row).toBe(LAST_ROW);
	});

	it('starts a month that begins on Sunday in the last column', () => {
		const grid = buildMonthGrid('2026-02-10T12:00:00Z');
		expect(grid.cells[0]).toMatchObject({ column: 6, row: 0 });
		expect(grid.cells).toHaveLength(28);
	});
});
