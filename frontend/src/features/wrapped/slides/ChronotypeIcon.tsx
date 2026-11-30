import { Chronotype } from '@/shared/enums/chronotype';

const SVG_ATTRIBUTES = {
	viewBox: '0 0 24 24',
	width: 48,
	height: 48,
	fill: 'none',
	stroke: 'currentColor',
	strokeWidth: 2,
	strokeLinecap: 'round',
	strokeLinejoin: 'round'
} as const;

const SUN =
	'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1';
const SUNRISE = 'M6 17a6 6 0 0 1 12 0M2 17h20M12 4v3M4.9 9.9 7 12M19.1 9.9 17 12';
const MOON = 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z';

const PATHS: Record<Chronotype, string> = {
	[Chronotype.EARLY_BIRD]: SUNRISE,
	[Chronotype.DAY_WALKER]: SUN,
	[Chronotype.NIGHT_OWL]: MOON
};

/** Sunrise, sun or moon for the chronotype, drawn inline in the text colour. */
export function ChronotypeIcon({ chronotype }: { chronotype: Chronotype }) {
	return (
		<svg {...SVG_ATTRIBUTES} aria-hidden>
			<path d={PATHS[chronotype]} />
		</svg>
	);
}
