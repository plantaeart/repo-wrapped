import { Text } from 'pixi.js';

const FAMILY_VARIABLE = '--font-family';
export const SCENE_WEIGHT_NORMAL = '500';
export const SCENE_WEIGHT_BOLD = '800';
const CENTER = 0.5;

/** Options of one piece of scene text: pixel size, fill color (a theme color number) and font weight. */
export type SceneTextOptions = { size: number; color: number; weight?: string; alpha?: number };

/** A centered piece of decoration text in the theme font. The real value is always also in the page. */
export function sceneText(
	text: string,
	{ size, color, weight = SCENE_WEIGHT_BOLD, alpha = 1 }: SceneTextOptions
): Text {
	const family = getComputedStyle(document.documentElement)
		.getPropertyValue(FAMILY_VARIABLE)
		.trim();
	const label = new Text({
		text,
		style: { fontFamily: family, fontSize: size, fontWeight: weight as '500', fill: color }
	});
	label.anchor.set(CENTER);
	label.alpha = alpha;
	return label;
}
