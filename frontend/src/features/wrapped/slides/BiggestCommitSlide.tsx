import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { components } from '@/shared/api/schema';
import { SHORT_SHA_LENGTH } from '@/shared/constants/slides';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function BiggestCommitSlide({ data }: { data: components['schemas']['BiggestCommitData'] }) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.BIGGEST_COMMIT} title={t('slides.biggestCommit.title')}>
			<p className={text.caption}>{data.headline}</p>
			<p className={text.note}>{t('slides.biggestCommit.author', { author: data.author })}</p>
			<p className={text.note}>
				{t('slides.biggestCommit.lines', {
					additions: formatNumber(data.additions),
					deletions: formatNumber(data.deletions)
				})}
			</p>
			<p className={text.note}>
				{t('slides.biggestCommit.sha', { sha: data.sha.slice(0, SHORT_SHA_LENGTH) })}
			</p>
		</SlideFrame>
	);
}
