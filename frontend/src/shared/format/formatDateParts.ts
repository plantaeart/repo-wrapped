import { LOCALE, UTC } from '@/shared/constants/format';

const weekday = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', timeZone: UTC });
const day = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', timeZone: UTC });
const monthYear = new Intl.DateTimeFormat(LOCALE, {
	month: 'long',
	year: 'numeric',
	timeZone: UTC
});

/** The pieces of a calendar leaf, read in UTC like every date of the analysis. */
export function formatDateParts(iso: string): { weekday: string; day: string; monthYear: string } {
	const date = new Date(iso);
	return {
		weekday: weekday.format(date),
		day: day.format(date),
		monthYear: monthYear.format(date)
	};
}
