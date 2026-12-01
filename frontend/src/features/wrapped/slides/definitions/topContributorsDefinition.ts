import { createTopContributorsScene } from '@/features/wrapped/scenes/TopContributorsScene';
import type { HighlightData } from '@/features/wrapped/slides/highlightData';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import { TopContributorsSlide } from '@/features/wrapped/slides/TopContributorsSlide';
import { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import { RANK_PREFIX } from '@/shared/constants/format';
import { HighlightKind } from '@/shared/enums/highlightKind';
import { avatarUrl } from '@/shared/format/avatarUrl';
import { t } from '@/shared/i18n/translate';
import { IconName } from '@/shared/ui/base/iconName';

export const topContributorsDefinition: SlideDefinition<
	HighlightData<typeof HighlightKind.TOP_CONTRIBUTORS>
> = {
	transition: SlideTransition.ZOOM,
	scene: (data, slide) => (context) =>
		createTopContributorsScene(context, data, (login) => avatarUrl(slide.repo.url, login)),
	Text: TopContributorsSlide,
	recap: (data) => {
		const leader = data.top?.[0];
		if (leader) {
			return { icon: IconName.PEOPLE, value: leader.name, label: t('slides.recap.topContributor') };
		}
		if (data.rank !== undefined) {
			return {
				icon: IconName.PEOPLE,
				value: `${RANK_PREFIX}${data.rank}`,
				label: t('slides.recap.rank')
			};
		}
		return undefined;
	}
};
