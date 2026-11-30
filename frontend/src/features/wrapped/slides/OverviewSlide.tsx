import { BigNumber } from '@/features/wrapped/slides/BigNumber';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import { Stat } from '@/features/wrapped/slides/Stat';
import type { components } from '@/shared/api/schema';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** Commits, lines added and removed, and the contributor count (global) or the user's share. */
export function OverviewSlide({
	data,
	user
}: {
	data: components['schemas']['OverviewData'];
	user: boolean;
}) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.OVERVIEW} title={t('slides.overview.commits')}>
			<BigNumber value={data.commits} />
			<dl className={text.stats}>
				<Stat label={t('slides.overview.additions')} value={formatNumber(data.additions)} />
				<Stat label={t('slides.overview.deletions')} value={formatNumber(data.deletions)} />
				{user ? (
					<Stat
						label={t('slides.overview.share')}
						value={t('slides.percent', { value: formatNumber(data.sharePercent) })}
					/>
				) : (
					<Stat label={t('slides.overview.contributors')} value={formatNumber(data.contributors)} />
				)}
			</dl>
		</SlideFrame>
	);
}
