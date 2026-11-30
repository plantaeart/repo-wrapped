import { GRAPH_HEIGHT, GRAPH_WIDTH } from '@/shared/constants/graph';

/** Static attributes of the background SVG: it fills the screen and crops instead of stretching. */
export const BACKGROUND_SVG = {
	viewBox: `0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`,
	preserveAspectRatio: 'xMidYMid slice',
	focusable: 'false'
} as const;
export const BRANCH_LINE = {
	fill: 'none',
	strokeWidth: 2,
	strokeLinejoin: 'round',
	strokeLinecap: 'round'
} as const;
export const GLOW = { cx: '30%', cy: '20%', r: '80%' } as const;
export const GLOW_START = { offset: '0%' } as const;
export const GLOW_END = { offset: '100%' } as const;
