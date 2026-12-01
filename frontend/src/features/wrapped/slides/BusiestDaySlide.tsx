import { DateBadge } from '@/features/wrapped/slides/parts/DateBadge';
import { HeroNumber } from '@/features/wrapped/slides/parts/HeroNumber';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import type { components } from '@/shared/api/schema';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The busiest date as a calendar leaf, and its commit count. */
export function BusiestDaySlide({ data }: SlideTextProps<components['schemas']['BusiestDayData']>) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.BUSIEST_DAY} title={t('slides.busiestDay.title')}>
			<DateBadge date={data.date} />
			<HeroNumber value={data.commits} unit={t('slides.busiestDay.commits')} />
		</SlideFrame>
	);
}
