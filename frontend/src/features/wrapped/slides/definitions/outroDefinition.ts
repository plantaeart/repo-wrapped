import { createOutroScene } from '@/features/wrapped/scenes/OutroScene';
import { OutroSlide } from '@/features/wrapped/slides/OutroSlide';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';

export const outroDefinition: SlideDefinition<null> = {
	transition: SlideTransition.ZOOM,
	scene: () => createOutroScene,
	Text: OutroSlide,
	recap: () => undefined
};
