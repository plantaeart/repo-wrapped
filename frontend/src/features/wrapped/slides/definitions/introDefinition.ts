import { createIntroScene } from '@/features/wrapped/scenes/IntroScene';
import { IntroSlide } from '@/features/wrapped/slides/IntroSlide';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';

export const introDefinition: SlideDefinition<null> = {
	transition: SlideTransition.IRIS,
	scene: () => createIntroScene,
	Text: IntroSlide,
	recap: () => undefined
};
