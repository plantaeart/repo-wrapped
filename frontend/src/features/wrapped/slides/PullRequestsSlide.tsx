import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import { Stat } from '@/features/wrapped/slides/Stat';
import type { components } from '@/shared/api/schema';
import { formatDuration } from '@/shared/format/formatDuration';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function PullRequestsSlide({ data }: { data: components['schemas']['PullRequestsData'] }) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.PULL_REQUESTS} title={t('slides.pullRequests.title')}>
			<dl className={text.stats}>
				<Stat label={t('slides.pullRequests.opened')} value={formatNumber(data.opened)} />
				<Stat label={t('slides.pullRequests.merged')} value={formatNumber(data.merged)} />
			</dl>
			{data.merged > 0 && (
				<p className={text.caption}>
					{t('slides.pullRequests.median', { duration: formatDuration(data.medianMergeHours) })}
				</p>
			)}
		</SlideFrame>
	);
}
