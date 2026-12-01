import type { LanguageRow } from '@/features/wrapped/slides/languageRow';
import { OTHER_LANGUAGE_NAME } from '@/shared/constants/slides';

const PALETTE_SIZE = 6;
const FULL = 100;

/**
 * The rows of the language shares, in the order received (largest first) except that `other` always comes last.
 * A meter is filled to the true share (`percent / 100`) and a language keeps the palette color of its rank, the
 * same the scene gives its blob; `other` has its own muted color.
 */
export function languageRows(
	languages: ReadonlyArray<{ name: string; percent: number }>
): LanguageRow[] {
	const named = languages.filter((language) => language.name !== OTHER_LANGUAGE_NAME);
	const other = languages.filter((language) => language.name === OTHER_LANGUAGE_NAME);
	return [...named, ...other].map((language, index) => {
		const isOther = language.name === OTHER_LANGUAGE_NAME;
		return {
			name: language.name,
			percent: language.percent,
			fraction: language.percent / FULL,
			color: isOther ? 'var(--language-other)' : `var(--language-${(index % PALETTE_SIZE) + 1})`,
			other: isOther
		};
	});
}
