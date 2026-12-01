import type { PeriodMode } from '@/features/home/components/periodMode';

/** What the period control holds: the mode and the raw value of each field (`''` when empty). */
export type PeriodChoice = {
	mode: PeriodMode;
	year: string;
	month: string;
	from: string;
	to: string;
};
