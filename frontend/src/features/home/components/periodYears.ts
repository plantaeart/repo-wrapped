import { FALLBACK_YEAR_SPAN, ISO_YEAR_LENGTH } from '@/shared/constants/period';

/** The years to offer, newest first: from the current one back to the repository's creation year, if known. */
export function periodYears(today: string, createdAt: string | undefined): string[] {
	const current = Number(today.slice(0, ISO_YEAR_LENGTH));
	const first = createdAt
		? Number(createdAt.slice(0, ISO_YEAR_LENGTH))
		: current - FALLBACK_YEAR_SPAN + 1;
	return Array.from({ length: Math.max(current - first + 1, 1) }, (_, i) => String(current - i));
}
