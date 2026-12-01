/** How a slide's scene replaces the previous one on the canvas. */
export const SlideTransition = {
	IRIS: 'iris',
	SLICE: 'slice',
	ZOOM: 'zoom',
	RIPPLE: 'ripple',
	SHATTER: 'shatter'
} as const;
export type SlideTransition = (typeof SlideTransition)[keyof typeof SlideTransition];
