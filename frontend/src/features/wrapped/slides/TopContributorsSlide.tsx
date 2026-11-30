import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { components } from '@/shared/api/schema';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The top contributors with their commits (global), or the user's rank among all contributors. */
export function TopContributorsSlide({
	data
}: {
	data: components['schemas']['TopContributorsData'];
}) {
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
			)}
		</SlideFrame>
	);
}
