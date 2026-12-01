import { useMemo } from 'react';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

const CONTEXTS = ['webgl2', 'webgl'] as const;

/** Whether this browser can create a WebGL context. Creates a canvas each call: ask once. */
export const hasWebGl = (): boolean => {
	const canvas = document.createElement('canvas');
	return CONTEXTS.some((name) => canvas.getContext(name) !== null);
};

/** Whether the story may draw scenes on a canvas: WebGL is there and the user has not asked for less motion. */
export const canvasSupported = (reducedMotion: boolean, webGl: boolean): boolean =>
	!reducedMotion && webGl;

/** `canvasSupported` for this browser and the current preference; WebGL is probed once per mount. */
export function useCanvasSupport(): boolean {
	const webGl = useMemo(() => hasWebGl(), []);
	return canvasSupported(useReducedMotion(), webGl);
}
