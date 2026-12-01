import { createBiggestCommitScene } from '@/features/wrapped/scenes/BiggestCommitScene';
import { BiggestCommitSlide } from '@/features/wrapped/slides/BiggestCommitSlide';
import type { HighlightData } from '@/features/wrapped/slides/highlightData';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { formatNumber } from '@/shared/format/formatNumber';
import { t } from '@/shared/i18n/translate';
import { IconName } from '@/shared/ui/base/iconName';

export const biggestCommitDefinition: SlideDefinition<
	HighlightData<typeof HighlightKind.BIGGEST_COMMIT>
> = {
	transition: SlideTransition.SHATTER,
	scene: (data) => (context) => createBiggestCommitScene(context, data),
	Text: BiggestCommitSlide,
	recap: (data) => ({
		icon: IconName.BOLT,
		value: formatNumber(data.additions + data.deletions),
		label: t('slides.recap.biggestCommit')
	})
};
