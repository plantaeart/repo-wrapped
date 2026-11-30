import { ChronotypeIcon } from '@/features/wrapped/slides/ChronotypeIcon';
import styles from '@/features/wrapped/slides/ActivityClockSlide.module.css';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { components } from '@/shared/api/schema';
import { AriaCurrent } from '@/shared/constants/htmlAttributes';
import { chronotypeLabel } from '@/shared/format/chronotypeLabel';
import { useTranslate } from '@/shared/i18n/useTranslate';

const FULL = 100;

/** Commits per UTC hour as 24 bars, the peak hour marked, and the chronotype. */
export function ActivityClockSlide({ data }: { data: components['schemas']['ActivityClockData'] }) {
	const t = useTranslate();
	const tallest = Math.max(...data.hours, 1);
	return (
		<SlideFrame kind={SlideKind.ACTIVITY_CLOCK} title={t('slides.activityClock.title')}>
			<ChronotypeIcon chronotype={data.chronotype} />
			<p className={text.caption}>{chronotypeLabel(data.chronotype)}</p>
			<p className={text.note}>{t('slides.activityClock.peak', { hour: data.peakHour })}</p>
			<ol className={styles.bars}>
				{data.hours.map((count, hour) => (
					<li
						key={hour}
						className={styles.bar}
						style={{ height: `${(count / tallest) * FULL}%` }}
						aria-current={hour === data.peakHour ? AriaCurrent.TRUE : undefined}
						aria-label={t('slides.activityClock.bar', { hour, count })}
					/>
				))}
			</ol>
		</SlideFrame>
	);
}
