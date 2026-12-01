import { HeroNumber } from '@/features/wrapped/slides/parts/HeroNumber';
import { StatChip } from '@/features/wrapped/slides/parts/StatChip';
import { StatChips } from '@/features/wrapped/slides/parts/StatChips';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import type { components } from '@/shared/api/schema';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** Commits, lines added and removed, and the contributor count (global) or the user's share. */
export function OverviewSlide({
	data,
	context
}: SlideTextProps<components['schemas']['OverviewData']>) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.OVERVIEW} title={t('slides.overview.commits')}>
			<HeroNumber value={data.commits} />
			<StatChips>
				<StatChip label={t('slides.overview.additions')} value={formatNumber(data.additions)} />
				<StatChip label={t('slides.overview.deletions')} value={formatNumber(data.deletions)} />
				{context.login !== undefined ? (
					<StatChip
						label={t('slides.overview.share')}
						value={t('slides.percent', { value: formatNumber(data.sharePercent) })}
					/>
				) : (
					<StatChip
						label={t('slides.overview.contributors')}
						value={formatNumber(data.contributors)}
					/>
				)}
			</StatChips>
		</SlideFrame>
	);
}
