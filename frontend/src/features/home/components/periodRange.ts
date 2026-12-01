import type { PeriodChoice } from '@/features/home/components/periodChoice';
import { PeriodMode } from '@/features/home/components/periodMode';
import type { WrappedPeriod } from '@/shared/api/wrappedPeriod';
import { ISO_DATE_LENGTH, MIN_PERIOD_DAY } from '@/shared/constants/period';

/** The raw bounds of a choice, `''` for an open end; undefined when a month is missing. */
function bounds(choice: PeriodChoice): { from: string; to: string } | undefined {
	switch (choice.mode) {
		case PeriodMode.ALL:
			return { from: '', to: '' };
		case PeriodMode.YEAR:
			return { from: `${choice.year}-01-01`, to: `${choice.year}-12-31` };
		case PeriodMode.MONTH: {
			if (!choice.month) return undefined;
			const [year = 0, month = 0] = choice.month.split('-').map(Number);
			// `month` is 1-based, so it is the next month's index: day 0 of it is the last day of this one.
			const last = new Date(Date.UTC(year, month, 0));
			return { from: `${choice.month}-01`, to: last.toISOString().slice(0, ISO_DATE_LENGTH) };
		}
		case PeriodMode.CUSTOM:
			return { from: choice.from, to: choice.to };
	}
}

/**
 * The period a choice stands for, with `to` never after `today` (both `YYYY-MM-DD`, UTC);
 * undefined when the choice is incomplete, starts after it ends or names a day before `MIN_PERIOD_DAY`.
 */
export function periodRange(choice: PeriodChoice, today: string): WrappedPeriod | undefined {
	const raw = bounds(choice);
	if (!raw) return undefined;
	if ((raw.from && raw.from < MIN_PERIOD_DAY) || (raw.to && raw.to < MIN_PERIOD_DAY))
		return undefined;
	const to = raw.to > today ? today : raw.to;
	if (raw.from && raw.from > (to || today)) return undefined;
	return { ...(raw.from ? { from: raw.from } : {}), ...(to ? { to } : {}) };
}
