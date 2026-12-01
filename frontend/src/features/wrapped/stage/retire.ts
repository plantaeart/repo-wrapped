import type { Container } from 'pixi.js';

/** Removes a scene that has left the stage and frees it. */
export function retire(container: Container | undefined): void {
	container?.destroy({ children: true });
}
