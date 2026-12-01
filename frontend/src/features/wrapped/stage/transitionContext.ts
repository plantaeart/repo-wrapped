import type { Container, Texture } from 'pixi.js';

/** What a transition works on: the stage holding both scenes, the canvas size and a way to photograph the old scene. */
export type TransitionContext = {
	stage: Container;
	next: Container;
	old: Container | undefined;
	width: number;
	height: number;
	snapshot: (container: Container) => Texture;
};
