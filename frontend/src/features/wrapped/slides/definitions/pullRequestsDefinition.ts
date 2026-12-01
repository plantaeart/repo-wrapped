import { createPullRequestsScene } from '@/features/wrapped/scenes/PullRequestsScene';
import type { HighlightData } from '@/features/wrapped/slides/highlightData';
import { PullRequestsSlide } from '@/features/wrapped/slides/PullRequestsSlide';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { formatDuration } from '@/shared/format/formatDuration';
import { t } from '@/shared/i18n/translate';
import { IconName } from '@/shared/ui/base/iconName';

export const pullRequestsDefinition: SlideDefinition<
	HighlightData<typeof HighlightKind.PULL_REQUESTS>
> = {
	transition: SlideTransition.SLICE,
	scene: (data) => (context) => createPullRequestsScene(context, data),
	Text: PullRequestsSlide,
	recap: (data) =>
		data.merged > 0
			? {
					icon: IconName.MERGE,
					value: formatDuration(data.medianMergeHours),
					label: t('slides.recap.medianMerge')
				}
			: undefined
};
