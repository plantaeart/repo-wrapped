import type { Impact } from '@/features/wrapped/scenes/impact';
import { ImpactKind } from '@/features/wrapped/scenes/impactKind';
import { seededRandom } from '@/shared/ui/seededRandom';

const MIN_DEBRIS = 36;
const MAX_DEBRIS = 180;
const DEBRIS_PER_DECADE = 24;
const EVEN_SHARE = 0.5;
// Pieces fly in an upward fan, never straight along the ground.
const FAN_START_SHARE = 0.04;
const FAN_SPREAD_SHARE = 0.92;
const FAN_START = Math.PI * FAN_START_SHARE;
const FAN_SPREAD = Math.PI * FAN_SPREAD_SHARE;
const MIN_SPEED = 0.3;
const MIN_SIZE = 0.35;

/**
 * Debris for a commit: the piece count grows with the logarithm of the lines changed (between a floor and
 * a cap), and each piece is an addition or a deletion in proportion to the two counts.
 */
export function buildImpact(additions: number, deletions: number, seed: number): Impact {
	const total = additions + deletions;
	const count = Math.min(
		MAX_DEBRIS,
		MIN_DEBRIS + Math.round(Math.log10(1 + total) * DEBRIS_PER_DECADE)
	);
	const additionShare = total > 0 ? additions / total : EVEN_SHARE;
	const random = seededRandom(seed);
	return {
		debris: Array.from({ length: count }, () => ({
			angle: -(FAN_START + random() * FAN_SPREAD),
			speed: MIN_SPEED + random() * (1 - MIN_SPEED),
			size: MIN_SIZE + random() * (1 - MIN_SIZE),
			kind: random() < additionShare ? ImpactKind.ADDITION : ImpactKind.DELETION
		}))
	};
}
