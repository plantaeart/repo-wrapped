import { LanguageShares } from '@/features/wrapped/slides/parts/LanguageShares';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import type { components } from '@/shared/api/schema';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The language shares as a hero percentage and ranked rows; the scene draws the blobs. */
export function LanguagesSlide({ data }: SlideTextProps<components['schemas']['LanguagesData']>) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.LANGUAGES} title={t('slides.languages.title')}>
			<LanguageShares languages={data.languages} />
		</SlideFrame>
	);
}
