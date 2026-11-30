import { LOCALE, UTC } from '@/shared/constants/format';

const formatter = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeZone: UTC });

/** An ISO instant as a calendar date in UTC, the day the analysis counts in. */
export const formatDate = (iso: string): string => formatter.format(new Date(iso));
