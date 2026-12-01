import { createLanguagesScene } from '@/features/wrapped/scenes/LanguagesScene';
import type { HighlightData } from '@/features/wrapped/slides/highlightData';
import { LanguagesSlide } from '@/features/wrapped/slides/LanguagesSlide';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import { OTHER_LANGUAGE_NAME } from '@/shared/constants/slides';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { t } from '@/shared/i18n/translate';
import { IconName } from '@/shared/ui/base/iconName';

export const languagesDefinition: SlideDefinition<HighlightData<typeof HighlightKind.LANGUAGES>> = {
	transition: SlideTransition.RIPPLE,
	scene: (data) => (context) => createLanguagesScene(context, data),
	Text: LanguagesSlide,
	recap: (data) => {
		const top = data.languages[0];
		if (!top) return undefined;
		return {
			icon: IconName.CODE,
			value: top.name === OTHER_LANGUAGE_NAME ? t('slides.languages.other') : top.name,
			label: t('slides.recap.topLanguage')
		};
	}
};
