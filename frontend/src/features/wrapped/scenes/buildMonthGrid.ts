const DAYS_PER_WEEK = 7;
const SUNDAY_SHIFT = 6;

/** A calendar month laid out Monday-first: one cell per day with its weekday column and week row. */
export type MonthGrid = {
	year: number;
	monthIndex: number;
	cells: Array<{ day: number; column: number; row: number; selected: boolean }>;
};

/** The real calendar month of an ISO instant (read in UTC), with exactly that day selected. */
export function buildMonthGrid(date: string): MonthGrid {
	const target = new Date(date);
	const year = target.getUTCFullYear();
	const monthIndex = target.getUTCMonth();
	const firstColumn =
		(new Date(Date.UTC(year, monthIndex, 1)).getUTCDay() + SUNDAY_SHIFT) % DAYS_PER_WEEK;
	const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
	const cells = Array.from({ length: days }, (_, index) => ({
		day: index + 1,
		column: (firstColumn + index) % DAYS_PER_WEEK,
		row: Math.floor((firstColumn + index) / DAYS_PER_WEEK),
		selected: index + 1 === target.getUTCDate()
	}));
	return { year, monthIndex, cells };
}
