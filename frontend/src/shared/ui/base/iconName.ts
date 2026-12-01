export const IconName = {
	CLOSE: 'close',
	CHEVRON: 'chevron',
	KEY: 'key',
	EYE: 'eye',
	EYE_OFF: 'eyeOff',
	FLAME: 'flame',
	CALENDAR: 'calendar',
	MOON: 'moon',
	PREVIOUS: 'previous',
	NEXT: 'next',
	PAUSE: 'pause',
	PLAY: 'play',
	REPLAY: 'replay',
	COMMITS: 'commits',
	PEOPLE: 'people',
	CLOCK: 'clock',
	MERGE: 'merge',
	CODE: 'code',
	BOLT: 'bolt'
} as const;
export type IconName = (typeof IconName)[keyof typeof IconName];
