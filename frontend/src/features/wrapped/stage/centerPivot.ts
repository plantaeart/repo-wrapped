import type { Container } from 'pixi.js';

const HALF = 0.5;

/** Scales a scene around the middle of the canvas instead of its corner. */
export function centerPivot(container: Container, width: number, height: number): void {
	container.pivot.set(width * HALF, height * HALF);
	container.position.set(width * HALF, height * HALF);
}

/** Back to the plain, corner-anchored layout. */
export function resetPivot(container: Container): void {
	container.pivot.set(0, 0);
	container.position.set(0, 0);
	container.scale.set(1);
	container.alpha = 1;
}
