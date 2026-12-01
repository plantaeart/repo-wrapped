import type { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTheme } from '@/features/wrapped/slides/slideTheme';

/** The gradient variables of a kind, defined in `theme/colors.css`: `--slide-<kind>-from` and `-to`. */
export const slideThemeOf = (kind: SlideKind): SlideTheme => ({
	from: `--slide-${kind}-from`,
	to: `--slide-${kind}-to`
});
