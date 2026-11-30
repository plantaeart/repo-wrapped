import { BigNumber } from '@/features/wrapped/slides/BigNumber';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { components } from '@/shared/api/schema';
import { formatDate } from '@/shared/format/formatDate';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function LongestStreakSlide({ data }: { data: components['schemas']['LongestStreakData'] }) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.LONGEST_STREAK} title={t('slides.longestStreak.title')}>
			<BigNumber value={data.days} />
			<p className={text.caption}>{t('slides.longestStreak.days')}</p>
			<p className={text.note}>
				{t('slides.longestStreak.range', {
					start: formatDate(data.start),
					end: formatDate(data.end)
				})}
			</p>
		</SlideFrame>
	);
}
