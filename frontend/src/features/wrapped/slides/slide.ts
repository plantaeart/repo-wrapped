import type { ReactNode } from 'react';
import type { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SceneFactory } from '@/features/wrapped/stage/sceneFactory';
import type { SlideTransition } from '@/features/wrapped/stage/slideTransition';

/** A built slide: its text (`node`), the scene drawn behind it on the canvas and the transition that brings it in. */
export type Slide = {
	kind: SlideKind;
	transition: SlideTransition;
	node: ReactNode;
	scene: SceneFactory | undefined;
};
