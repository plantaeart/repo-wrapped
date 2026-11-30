export const IconName = {
	CLOSE: 'close',
	CHEVRON: 'chevron',
	KEY: 'key',
	FLAME: 'flame',
	CALENDAR: 'calendar',
	MOON: 'moon',
	PREVIOUS: 'previous',
	NEXT: 'next',
	PAUSE: 'pause',
	PLAY: 'play',
	REPLAY: 'replay'
} as const;
export type IconName = (typeof IconName)[keyof typeof IconName];
