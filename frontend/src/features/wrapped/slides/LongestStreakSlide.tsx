import { HeroNumber } from '@/features/wrapped/slides/parts/HeroNumber';
import { RangeChip } from '@/features/wrapped/slides/parts/RangeChip';
import { SceneDrawn } from '@/features/wrapped/slides/parts/SceneDrawn';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import type { components } from '@/shared/api/schema';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The flame draws the number of days; the page names it and gives the range. */
export function LongestStreakSlide({
	data
}: SlideTextProps<components['schemas']['LongestStreakData']>) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.LONGEST_STREAK} title={t('slides.longestStreak.title')}>
			<SceneDrawn>
				<HeroNumber value={data.days} />
			</SceneDrawn>
			<p className={text.caption}>{t('slides.longestStreak.days')}</p>
			<RangeChip start={data.start} end={data.end} />
		</SlideFrame>
	);
}
