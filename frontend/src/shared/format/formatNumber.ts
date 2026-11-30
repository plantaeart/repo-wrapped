import { LOCALE, MAX_FRACTION_DIGITS } from '@/shared/constants/format';

const formatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: MAX_FRACTION_DIGITS });

export const formatNumber = (value: number): string => formatter.format(value);
