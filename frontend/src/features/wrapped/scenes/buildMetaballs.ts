import type { MetaBlob } from '@/features/wrapped/scenes/metaBlob';

const CENTER_X = 0.68;
const CENTER_Y = 0.4;
const FULL_PERCENT = 100;
const REGION = 0.22;
const MAX_ASPECT = 1.2;
// Blob centers sit where the visible discs just touch: closer and a small blob would sink into the big one; the soft tails still fuse them.
const OVERLAP = 1;
// A share so small its blob would vanish is lifted to this radius, as a fraction of the unit.
const MIN_RADIUS = 0.06;
const FIRST_ANGLE = -0.6;
const GOLDEN_ANGLE = 2.399963;

/**
 * A blob per language, radius^2 proportional to its percent (a floor keeps tiny shares visible). The biggest sits at the center and the others
 * around it, each overlapping it a little so the blobs read as one drop.
 */
export function buildMetaballs(
	languages: ReadonlyArray<{ name: string; percent: number }>,
	width: number,
	height: number
): MetaBlob[] {
	const unit = REGION * Math.min(width, height * MAX_ASPECT);
	const radii = languages.map(({ percent }) =>
		Math.max(unit * Math.sqrt(Math.max(percent, 0) / FULL_PERCENT), unit * MIN_RADIUS)
	);
	const ranked = languages
		.map((_, index) => index)
		.sort((a, b) => (languages[b]?.percent ?? 0) - (languages[a]?.percent ?? 0) || a - b);
	const biggest = radii[ranked[0] ?? 0] ?? 0;
	const centerX = width * CENTER_X;
	const centerY = height * CENTER_Y;
	return languages.map(({ name }, index) => {
		const radius = radii[index] ?? 0;
		const rank = ranked.indexOf(index);
		if (rank === 0) return { name, radius, x: centerX, y: centerY };
		const angle = FIRST_ANGLE + rank * GOLDEN_ANGLE;
		const distance = OVERLAP * (biggest + radius);
		return {
			name,
			radius,
			x: centerX + Math.cos(angle) * distance,
			y: centerY + Math.sin(angle) * distance
		};
	});
}
