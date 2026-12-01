export const PeriodMode = { ALL: 'all', YEAR: 'year', MONTH: 'month', CUSTOM: 'custom' } as const;
export type PeriodMode = (typeof PeriodMode)[keyof typeof PeriodMode];
