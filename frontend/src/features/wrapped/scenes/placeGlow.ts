import type { Graphics } from 'pixi.js';

/** Puts a `glowDisc` at a spot with a radius in pixels, an opacity and a tint; `squash` flattens it to an ellipse (1 is a circle). */
export function placeGlow(
	glow: Graphics,
	x: number,
	y: number,
	radius: number,
	alpha: number,
	tint: number,
	squash = 1
): void {
	glow.position.set(x, y);
	glow.scale.set(radius, radius * squash);
	glow.alpha = alpha;
	glow.tint = tint;
}
