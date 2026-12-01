import { Application } from 'pixi.js';
import type { SlideKind } from '@/features/wrapped/slides/slideKind';
import { createTransition } from '@/features/wrapped/stage/createTransition';
import { readSceneColors } from '@/features/wrapped/stage/readSceneColors';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneFactory } from '@/features/wrapped/stage/sceneFactory';
import type { Stage } from '@/features/wrapped/stage/stage';
import type { Transition } from '@/features/wrapped/stage/transition';
import { MAX_RESOLUTION, MS_PER_SECOND, TRANSITION_MS } from '@/shared/constants/story';

/** Creates the Pixi application inside `host` and the controller that swaps scenes on it. Rejects if WebGL cannot start. */
export async function createStage(host: HTMLElement): Promise<Stage> {
	const app = new Application();
	await app.init({
		resizeTo: host,
		backgroundAlpha: 0,
		antialias: true,
		autoDensity: true,
		resolution: Math.min(window.devicePixelRatio, MAX_RESOLUTION),
		preference: 'webgl'
	});
	host.appendChild(app.canvas);

	let paused = false;
	let current: { scene: Scene; time: number } | undefined;
	let leaving: { scene: Scene; time: number } | undefined;
	let running: { transition: Transition; elapsed: number } | undefined;
	let showing: { factory: SceneFactory; kind: SlideKind } | undefined;

	const build = ({ factory, kind }: { factory: SceneFactory; kind: SlideKind }) => {
		const scene = factory({
			width: app.screen.width,
			height: app.screen.height,
			colors: readSceneColors(kind)
		});
		app.stage.addChild(scene.container);
		return { scene, time: 0 };
	};

	const settle = () => {
		running?.transition.finish();
		running = undefined;
		leaving = undefined;
	};

	app.ticker.add((ticker) => {
		// Pausing freezes the scenes, not a change of slide that is already under way.
		const seconds = paused ? 0 : ticker.deltaMS / MS_PER_SECOND;
		for (const mounted of [leaving, current]) {
			// The shatter transition frees the old scene at once: its photograph is what flies off.
			if (!mounted || mounted.scene.container.destroyed) continue;
			mounted.time += seconds;
			mounted.scene.update(mounted.time);
		}
		if (!running) return;
		running.elapsed += ticker.deltaMS;
		const progress = Math.min(running.elapsed / TRANSITION_MS, 1);
		running.transition.update(progress);
		if (progress >= 1) settle();
	});

	app.renderer.on('resize', () => {
		if (!showing || running) return;
		const stale = current;
		current = build(showing);
		stale?.scene.container.destroy({ children: true });
	});

	return {
		show: (factory, kind, transition) => {
			settle();
			showing = { factory, kind };
			leaving = current;
			current = build(showing);
			running = {
				transition: createTransition(transition, {
					stage: app.stage,
					next: current.scene.container,
					old: leaving?.scene.container,
					width: app.screen.width,
					height: app.screen.height,
					snapshot: (container) => app.renderer.generateTexture(container)
				}),
				elapsed: 0
			};
			running.transition.update(0);
		},
		setPaused: (value) => {
			paused = value;
		},
		destroy: () => {
			app.destroy(true, { children: true });
		}
	};
}
