import styles from '@/features/wrapped/slides/LanguagesSlide.module.css';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { components } from '@/shared/api/schema';
import { OTHER_LANGUAGE_NAME } from '@/shared/constants/slides';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';

const PALETTE_SIZE = 6;

const colorOf = (name: string, index: number): string =>
	name === OTHER_LANGUAGE_NAME
		? 'var(--language-other)'
		: `var(--language-${(index % PALETTE_SIZE) + 1})`;

/** A stacked bar and a legend, one entry per language; the backend sends `other` last. */
export function LanguagesSlide({ data }: { data: components['schemas']['LanguagesData'] }) {
	const t = useTranslate();
	const label = (name: string) =>
		name === OTHER_LANGUAGE_NAME ? t('slides.languages.other') : name;
	return (
		<SlideFrame kind={SlideKind.LANGUAGES} title={t('slides.languages.title')}>
			<div className={styles.bar} aria-hidden>
				{data.languages.map((language, index) => (
					<div
						key={language.name}
						style={{ flexGrow: language.percent, background: colorOf(language.name, index) }}
					/>
				))}
			</div>
			<ul className={styles.legend}>
				{data.languages.map((language, index) => (
					<li key={language.name}>
						<span
							className={styles.swatch}
							style={{ background: colorOf(language.name, index) }}
							aria-hidden
						/>
						{t('slides.languages.entry', {
							name: label(language.name),
							percent: formatNumber(language.percent)
						})}
					</li>
				))}
			</ul>
		</SlideFrame>
	);
}
