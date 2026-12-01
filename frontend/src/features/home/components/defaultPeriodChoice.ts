import type { PeriodChoice } from '@/features/home/components/periodChoice';
import { PeriodMode } from '@/features/home/components/periodMode';
import { ISO_MONTH_LENGTH, ISO_YEAR_LENGTH } from '@/shared/constants/period';

/** All time, with the year and month fields on the current ones; `today` is `YYYY-MM-DD`. */
export const defaultPeriodChoice = (today: string): PeriodChoice => ({
	mode: PeriodMode.ALL,
	year: today.slice(0, ISO_YEAR_LENGTH),
	month: today.slice(0, ISO_MONTH_LENGTH),
	from: '',
	to: ''
});
