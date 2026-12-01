import { LOCALE, UTC } from '@/shared/constants/format';

const DAYS_PER_WEEK = 7;
// 2024-01-01 is a Monday, the first column of the month grid.
const MONDAY_YEAR = 2024;
const monthFormatter = new Intl.DateTimeFormat(LOCALE, {
	month: 'long',
	year: 'numeric',
	timeZone: UTC
});
const weekdayFormatter = new Intl.DateTimeFormat(LOCALE, { weekday: 'narrow', timeZone: UTC });

/** A month such as "September 2026", in UTC. */
export const formatMonthYear = (year: number, monthIndex: number): string =>
	monthFormatter.format(new Date(Date.UTC(year, monthIndex, 1)));

/** The seven narrow weekday letters, Monday first. */
export const narrowWeekdays = (): string[] =>
	Array.from({ length: DAYS_PER_WEEK }, (_, index) =>
		weekdayFormatter.format(new Date(Date.UTC(MONDAY_YEAR, 0, 1 + index)))
	);
