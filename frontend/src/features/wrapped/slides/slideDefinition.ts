import type { ComponentType } from 'react';
import type { RecapEntry } from '@/features/wrapped/slides/recapEntry';
import type { SlideContext } from '@/features/wrapped/slides/slideContext';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import type { SceneFactory } from '@/features/wrapped/stage/sceneFactory';
import type { SlideTransition } from '@/features/wrapped/stage/slideTransition';

/**
 * Everything a slide kind is, in one place: the transition that brings it in, the scene drawn behind it,
 * its text, and the line it adds to the closing recap. The gradient comes from the kind (`slideTheme`).
 * `D` is the highlight data the kind reads (nothing for the intro and the outro).
 */
export type SlideDefinition<D> = {
	transition: SlideTransition;
	scene: (data: D, context: SlideContext) => SceneFactory;
	Text: ComponentType<SlideTextProps<D>>;
	recap: (data: D, context: SlideContext) => RecapEntry | undefined;
};
