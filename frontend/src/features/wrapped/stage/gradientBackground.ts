import { FillGradient, Graphics } from 'pixi.js';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';

const TOP_LEFT = { x: 0, y: 0 };
const BOTTOM_RIGHT = { x: 1, y: 1 };

/** The slide's diagonal gradient as a full-canvas rectangle: every scene starts with it, so a transition reveals a whole slide. */
export function gradientBackground({ width, height, colors }: SceneContext): Graphics {
	const gradient = new FillGradient({
		type: 'linear',
		start: TOP_LEFT,
		end: BOTTOM_RIGHT,
		colorStops: [
			{ offset: 0, color: colors.from },
			{ offset: 1, color: colors.to }
		]
	});
	return new Graphics().rect(0, 0, width, height).fill(gradient);
}
