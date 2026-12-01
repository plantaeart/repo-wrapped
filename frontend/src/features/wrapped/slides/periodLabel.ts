import type { Wrapped } from '@/shared/api/wrappedSchema';
import { MS_PER_DAY } from '@/shared/constants/period';
import { formatDate } from '@/shared/format/formatDate';
import { t } from '@/shared/i18n/translate';

/** The period of a filter as text, e.g. `Jan 1, 2025 – Dec 31, 2025`; undefined for all time. `until` is exclusive, so the last day shown is the one before. */
export function periodLabel({ from, until }: Wrapped['filter']): string | undefined {
	const first = from && formatDate(from);
	const last = until && formatDate(new Date(Date.parse(until) - MS_PER_DAY).toISOString());
	if (first && last) return t('slides.period.range', { from: first, to: last });
	if (first) return t('slides.period.since', { from: first });
	if (last) return t('slides.period.until', { to: last });
	return undefined;
}
