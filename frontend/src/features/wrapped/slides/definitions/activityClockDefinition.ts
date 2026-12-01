import { createActivityClockScene } from '@/features/wrapped/scenes/ActivityClockScene';
import { ActivityClockSlide } from '@/features/wrapped/slides/ActivityClockSlide';
import type { HighlightData } from '@/features/wrapped/slides/highlightData';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { t } from '@/shared/i18n/translate';
import { IconName } from '@/shared/ui/base/iconName';

export const activityClockDefinition: SlideDefinition<
	HighlightData<typeof HighlightKind.ACTIVITY_CLOCK>
> = {
	transition: SlideTransition.IRIS,
	scene: (data) => (context) => createActivityClockScene(context, data),
	Text: ActivityClockSlide,
	recap: (data) => ({
		icon: IconName.CLOCK,
		value: t('slides.activityClock.peakValue', { hour: data.peakHour }),
		label: t('slides.recap.peakHour')
	})
};
