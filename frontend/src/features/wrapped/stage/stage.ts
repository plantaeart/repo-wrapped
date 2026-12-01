import type { SceneFactory } from '@/features/wrapped/stage/sceneFactory';
import type { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTransition } from '@/features/wrapped/stage/slideTransition';

/** The canvas of the story: shows one scene at a time, with the transition of the slide that brings it in. */
export type Stage = {
	show: (factory: SceneFactory, kind: SlideKind, transition: SlideTransition) => void;
	setPaused: (paused: boolean) => void;
	destroy: () => void;
};
