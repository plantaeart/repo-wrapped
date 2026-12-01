import { HeroNumber } from '@/features/wrapped/slides/parts/HeroNumber';
import { SceneDrawn } from '@/features/wrapped/slides/parts/SceneDrawn';
import { StatChip } from '@/features/wrapped/slides/parts/StatChip';
import { StatChips } from '@/features/wrapped/slides/parts/StatChips';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import type { components } from '@/shared/api/schema';
import { durationParts } from '@/shared/format/formatDuration';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The scene flies the median time to merge through a wormhole (visible text without a canvas); with nothing merged, the opened count takes its place. */
export function PullRequestsSlide({
	data
}: SlideTextProps<components['schemas']['PullRequestsData']>) {
	const t = useTranslate();
	const merged = data.merged > 0;
	const median = durationParts(data.medianMergeHours);
	return (
		<SlideFrame kind={SlideKind.PULL_REQUESTS} title={t('slides.pullRequests.title')}>
			<SceneDrawn>
				{merged ? (
					<HeroNumber speed value={median.count} unit={median.unit} />
				) : (
					<HeroNumber speed value={data.opened} unit={t('slides.pullRequests.opened')} />
				)}
				{merged && <p className={text.note}>{t('slides.pullRequests.medianLabel')}</p>}
			</SceneDrawn>
			<StatChips>
				<StatChip label={t('slides.pullRequests.opened')} value={formatNumber(data.opened)} />
				<StatChip label={t('slides.pullRequests.merged')} value={formatNumber(data.merged)} />
			</StatChips>
		</SlideFrame>
	);
}
