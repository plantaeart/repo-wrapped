import { IconName } from '@/shared/ui/base/iconName';

/** Stroke paths on a 24 x 24 grid. */
export const ICON_PATHS: Record<IconName, string> = {
	[IconName.CLOSE]: 'M6 6l12 12M18 6L6 18',
	[IconName.CHEVRON]: 'M6 9l6 6 6-6',
	[IconName.KEY]: 'M15 7a4 4 0 1 1-3.5 5.9L4 20.4V16h3v-2h2v-2h2.1A4 4 0 0 1 15 7Z',
	[IconName.EYE]: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
	[IconName.EYE_OFF]:
		'M3 3l18 18M10.6 5.1A9.6 9.6 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.7M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a9.5 9.5 0 0 0 4.4-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2',
	[IconName.FLAME]: 'M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9Z',
	[IconName.CALENDAR]: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
	[IconName.MOON]: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
	[IconName.PREVIOUS]: 'M15 6l-6 6 6 6',
	[IconName.NEXT]: 'M9 6l6 6-6 6',
	[IconName.PAUSE]: 'M8 5v14M16 5v14',
	[IconName.PLAY]: 'M7 4l13 8-13 8Z',
	[IconName.REPLAY]: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5',
	[IconName.COMMITS]: 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM3 12h6M15 12h6',
	[IconName.PEOPLE]:
		'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM3 19a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5.5M18 14.2A6 6 0 0 1 21 19',
	[IconName.CLOCK]: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
	[IconName.MERGE]:
		'M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a9 9 0 0 1-9 9',
	[IconName.CODE]: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
	[IconName.BOLT]: 'M13 2L4 14h7l-1 8 9-12h-7l1-8Z'
};
