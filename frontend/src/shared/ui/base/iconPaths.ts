import { IconName } from '@/shared/ui/base/iconName';

/** Stroke paths on a 24 x 24 grid. */
export const ICON_PATHS: Record<IconName, string> = {
	[IconName.CLOSE]: 'M6 6l12 12M18 6L6 18',
	[IconName.CHEVRON]: 'M6 9l6 6 6-6',
	[IconName.KEY]: 'M15 7a4 4 0 1 1-3.5 5.9L4 20.4V16h3v-2h2v-2h2.1A4 4 0 0 1 15 7Z',
	[IconName.FLAME]: 'M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9Z',
	[IconName.CALENDAR]: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
	[IconName.MOON]: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
	[IconName.PREVIOUS]: 'M15 6l-6 6 6 6',
	[IconName.NEXT]: 'M9 6l6 6-6 6',
	[IconName.PAUSE]: 'M8 5v14M16 5v14',
	[IconName.PLAY]: 'M7 4l13 8-13 8Z',
	[IconName.REPLAY]: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5'
};
