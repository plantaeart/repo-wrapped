import { createOverviewScene } from '@/features/wrapped/scenes/OverviewScene';
import type { HighlightData } from '@/features/wrapped/slides/highlightData';
import { OverviewSlide } from '@/features/wrapped/slides/OverviewSlide';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { formatNumber } from '@/shared/format/formatNumber';
import { t } from '@/shared/i18n/translate';
import { IconName } from '@/shared/ui/base/iconName';

export const overviewDefinition: SlideDefinition<HighlightData<typeof HighlightKind.OVERVIEW>> = {
	transition: SlideTransition.SLICE,
	scene: (data) => (context) => createOverviewScene(context, data),
	Text: OverviewSlide,
	recap: (data) => ({
		icon: IconName.COMMITS,
		value: formatNumber(data.commits),
		label: t('slides.recap.commits')
	})
};
