import { ChronotypeIcon } from '@/features/wrapped/slides/ChronotypeIcon';
import { StatChip } from '@/features/wrapped/slides/parts/StatChip';
import { StatChips } from '@/features/wrapped/slides/parts/StatChips';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import type { components } from '@/shared/api/schema';
import { AriaCurrent } from '@/shared/constants/htmlAttributes';
import { chronotypeLabel } from '@/shared/format/chronotypeLabel';
import { useTranslate } from '@/shared/i18n/useTranslate';
import visuallyHidden from '@/shared/ui/visuallyHidden.module.css';

/** The chronotype and the peak hour; the dial draws the 24 hourly counts and the page lists them for assistive technology. */
export function ActivityClockSlide({
	data
}: SlideTextProps<components['schemas']['ActivityClockData']>) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.ACTIVITY_CLOCK} title={t('slides.activityClock.title')}>
			<ChronotypeIcon chronotype={data.chronotype} />
			<p className={text.caption}>{chronotypeLabel(data.chronotype)}</p>
			<StatChips>
				<StatChip
					label={t('slides.activityClock.peakLabel')}
					value={t('slides.activityClock.peakValue', { hour: data.peakHour })}
				/>
			</StatChips>
			<ol className={visuallyHidden.hidden}>
				{data.hours.map((count, hour) => (
					<li
						key={hour}
						aria-current={hour === data.peakHour ? AriaCurrent.TRUE : undefined}
						aria-label={t('slides.activityClock.bar', { hour, count })}
					/>
				))}
			</ol>
		</SlideFrame>
	);
}
