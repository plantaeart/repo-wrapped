import { Graphics, type FillGradient } from 'pixi.js';

/** A disc of radius 1 filled with a shared radial gradient: scale it to the size you want and tint it, so a glow costs no redraw. */
export function glowDisc(fill: FillGradient): Graphics {
	return new Graphics().circle(0, 0, 1).fill(fill);
}
