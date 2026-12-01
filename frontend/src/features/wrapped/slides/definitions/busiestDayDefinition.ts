import { createBusiestDayScene } from '@/features/wrapped/scenes/BusiestDayScene';
import { BusiestDaySlide } from '@/features/wrapped/slides/BusiestDaySlide';
import type { HighlightData } from '@/features/wrapped/slides/highlightData';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { formatDate } from '@/shared/format/formatDate';
import { t } from '@/shared/i18n/translate';
import { IconName } from '@/shared/ui/base/iconName';

export const busiestDayDefinition: SlideDefinition<
	HighlightData<typeof HighlightKind.BUSIEST_DAY>
> = {
	transition: SlideTransition.RIPPLE,
	scene: (data) => (context) => createBusiestDayScene(context, data),
	Text: BusiestDaySlide,
	recap: (data) => ({
		icon: IconName.CALENDAR,
		value: formatDate(data.date),
		label: t('slides.recap.busiestDay')
	})
};
