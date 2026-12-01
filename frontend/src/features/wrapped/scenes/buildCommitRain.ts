import { CommitDropKind } from '@/features/wrapped/scenes/commitDropKind';
import { seededRandom } from '@/shared/ui/seededRandom';

const MIN_SPEED = 0.35;
const SPEED_RANGE = 0.65;
const MIN_LENGTH = 0.03;
const LENGTH_RANGE = 0.07;
const MAX_DELAY = 6;

/** Falling drops; x is a 0..1 share of the width, speed and length are shares of the height per second. */
export function buildCommitRain(
	additions: number,
	deletions: number,
	limit: number,
	seed: number
): Array<{
	kind: (typeof CommitDropKind)[keyof typeof CommitDropKind];
	x: number;
	speed: number;
	length: number;
	delay: number;
}> {
	const changed = additions + deletions;
	const total = changed === 0 ? 0 : Math.min(limit, changed);
	const green = changed === 0 ? 0 : Math.round((total * additions) / changed);
	const random = seededRandom(seed);
	return Array.from({ length: total }, (_, index) => ({
		// Evenly mixed, so the ratio holds for any prefix too.
		kind:
			Math.floor(((index + 1) * green) / total) > Math.floor((index * green) / total)
				? CommitDropKind.Addition
				: CommitDropKind.Deletion,
		x: random(),
		speed: MIN_SPEED + random() * SPEED_RANGE,
		length: MIN_LENGTH + random() * LENGTH_RANGE,
		delay: random() * MAX_DELAY
	}));
}
