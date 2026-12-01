import { SceneDrawn } from '@/features/wrapped/slides/parts/SceneDrawn';
import { StatChip } from '@/features/wrapped/slides/parts/StatChip';
import { StatChips } from '@/features/wrapped/slides/parts/StatChips';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import type { components } from '@/shared/api/schema';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The podium draws the leaders; the page keeps their list for assistive technology (visible without a canvas), and the user's rank. */
export function TopContributorsSlide({
	data
}: SlideTextProps<components['schemas']['TopContributorsData']>) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.TOP_CONTRIBUTORS} title={t('slides.topContributors.title')}>
			{data.rank !== undefined && (
				<p className={text.caption}>
					{t('slides.topContributors.rank', {
						rank: formatNumber(data.rank),
						total: formatNumber(data.contributors)
					})}
				</p>
			)}
			{data.top && (
				<SceneDrawn>
					<ol className={text.list}>
						{data.top.map((contributor) => (
							<li key={contributor.name}>
								{t('slides.topContributors.entry', {
									name: contributor.name,
									count: formatNumber(contributor.commits)
								})}
							</li>
						))}
					</ol>
				</SceneDrawn>
			)}
			<StatChips>
				<StatChip
					label={t('slides.topContributors.total')}
					value={formatNumber(data.contributors)}
				/>
			</StatChips>
		</SlideFrame>
	);
}
