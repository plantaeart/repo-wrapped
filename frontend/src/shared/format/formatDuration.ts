import { HOURS_PER_DAY, MINUTES_PER_HOUR } from '@/shared/constants/slides';
import { LOCALE } from '@/shared/constants/format';
import { t } from '@/shared/i18n/translate';

const plurals = new Intl.PluralRules(LOCALE);

function inUnit(hours: number): { unit: 'minutes' | 'hours' | 'days'; count: number } {
	// Round before choosing the unit, so 59.9 minutes is "1 hour" and 23.6 hours is "1 day".
	const minutes = Math.round(hours * MINUTES_PER_HOUR);
	if (minutes < MINUTES_PER_HOUR) return { unit: 'minutes', count: minutes };
	const wholeHours = Math.round(hours);
	if (wholeHours < HOURS_PER_DAY) return { unit: 'hours', count: wholeHours };
	return { unit: 'days', count: Math.round(hours / HOURS_PER_DAY) };
}

/** A span in hours as a count and the name of the unit (`4`, `hours`): the figure and the unit of a hero number. */
export function durationParts(hours: number): { count: number; unit: string } {
	const { unit, count } = inUnit(hours);
	const rule = plurals.select(count) === 'one' ? 'one' : 'other';
	return { count, unit: t(`durationUnit.${unit}.${rule}`) };
}

/** A span in hours as the largest whole unit that fits: minutes, hours or days. */
export function formatDuration(hours: number): string {
	const { unit, count } = inUnit(hours);
	const rule = plurals.select(count) === 'one' ? 'one' : 'other';
	return t(`duration.${unit}.${rule}`, { count });
}
