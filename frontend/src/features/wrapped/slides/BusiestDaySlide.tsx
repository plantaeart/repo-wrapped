import { BigNumber } from '@/features/wrapped/slides/BigNumber';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { components } from '@/shared/api/schema';
import { formatDate } from '@/shared/format/formatDate';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function BusiestDaySlide({ data }: { data: components['schemas']['BusiestDayData'] }) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.BUSIEST_DAY} title={t('slides.busiestDay.title')}>
			<p className={text.caption}>{formatDate(data.date)}</p>
			<BigNumber value={data.commits} />
			<p className={text.note}>{t('slides.busiestDay.commits')}</p>
		</SlideFrame>
	);
}
