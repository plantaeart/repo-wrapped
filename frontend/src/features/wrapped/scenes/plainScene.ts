import { Container } from 'pixi.js';
import { gradientBackground } from '@/features/wrapped/stage/gradientBackground';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';

/** The slide's gradient and nothing else: the starting point of a scene, and what a scene adds to. */
export function plainScene(context: SceneContext): Scene & { background: Container } {
	const container = new Container();
	const background = gradientBackground(context);
	container.addChild(background);
	return { container, background, update: () => undefined };
}
