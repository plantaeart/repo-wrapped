import { Color } from 'pixi.js';
import type { SceneColors } from '@/features/wrapped/stage/sceneColors';
import type { SlideKind } from '@/features/wrapped/slides/slideKind';

const LANGUAGE_COUNT = 6;

const read = (name: string): number =>
	new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim()).toNumber();

/** The theme colors of a slide kind, read from the CSS variables of `theme/colors.css`. */
export function readSceneColors(kind: SlideKind): SceneColors {
	return {
		from: read(`--slide-${kind}-from`),
		to: read(`--slide-${kind}-to`),
		accent: read('--color-accent'),
		accent2: read('--color-accent-2'),
		text: read('--color-text'),
		muted: read('--color-muted'),
		ice: read('--color-ice'),
		languages: Array.from({ length: LANGUAGE_COUNT }, (_, index) =>
			read(`--language-${index + 1}`)
		),
		other: read('--language-other')
	};
}
