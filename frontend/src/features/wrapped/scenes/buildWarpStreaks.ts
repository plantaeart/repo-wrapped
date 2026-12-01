import { seededRandom } from '@/shared/ui/seededRandom';

const TWO = 2;
const FULL_TURN = Math.PI * TWO;
const JITTER_MIN = 0.1;
const JITTER_RANGE = 0.8;
const LENGTH_MIN = 0.4;
const LENGTH_RANGE = 0.6;

/** Streaks radiating from a vanishing point; `angle` is distinct per streak, `depth`, `length` and `hue` are shares in [0, 1). */
export function buildWarpStreaks(
	count: number,
	seed: number
): Array<{ angle: number; depth: number; length: number; hue: number }> {
	const random = seededRandom(seed);
	return Array.from({ length: count }, (_unused, index) => ({
		// One jittered angle per equal slice of the circle keeps angles apart and evenly spread.
		angle: ((index + JITTER_MIN + random() * JITTER_RANGE) / count) * FULL_TURN,
		depth: random(),
		length: LENGTH_MIN + random() * LENGTH_RANGE,
		hue: random()
	}));
}
