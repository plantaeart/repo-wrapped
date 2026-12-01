import { createLongestStreakScene } from '@/features/wrapped/scenes/LongestStreakScene';
import type { HighlightData } from '@/features/wrapped/slides/highlightData';
import { LongestStreakSlide } from '@/features/wrapped/slides/LongestStreakSlide';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { formatNumber } from '@/shared/format/formatNumber';
import { t } from '@/shared/i18n/translate';
import { IconName } from '@/shared/ui/base/iconName';

export const longestStreakDefinition: SlideDefinition<
	HighlightData<typeof HighlightKind.LONGEST_STREAK>
> = {
	transition: SlideTransition.SHATTER,
	scene: (data) => (context) => createLongestStreakScene(context, data),
	Text: LongestStreakSlide,
	recap: (data) => ({
		icon: IconName.FLAME,
		value: formatNumber(data.days),
		label: t('slides.recap.streak')
	})
};
