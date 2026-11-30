export const IconName = {
	CLOSE: 'close',
	CHEVRON: 'chevron',
	KEY: 'key',
	FLAME: 'flame',
	CALENDAR: 'calendar',
	MOON: 'moon'
} as const;
export type IconName = (typeof IconName)[keyof typeof IconName];
