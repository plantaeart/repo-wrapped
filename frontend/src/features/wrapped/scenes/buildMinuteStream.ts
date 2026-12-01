import { seededRandom } from '@/shared/ui/seededRandom';

const TWO = 2;
const FULL_TURN = Math.PI * TWO;
const LANE_JITTER = 0.8;
const GOLDEN = 0.618;
const DELAY_SPAN = 1.4;
const DELAY_JITTER = 0.06;

/**
 * Minute counters rushing out of the wormhole ahead of the median: `value` rises strictly through whole minutes
 * and ends on `medianMinutes` (fewer than `count` when the median is too small to have that many), `lane` is the
 * angle it flies along, `delay` the seconds before it launches and `depth` a share in [0, 1).
 */
export function buildMinuteStream(
	medianMinutes: number,
	count: number,
	seed: number
): Array<{ value: number; lane: number; delay: number; depth: number }> {
	const random = seededRandom(seed);
	const total = Math.max(Math.min(count, Math.floor(medianMinutes)), 0);
	return Array.from({ length: total }, (_unused, index) => {
		// One value per equal slice of 1..median keeps them strictly increasing; the last slice is pinned to the median.
		const low = Math.floor((medianMinutes * index) / total) + 1;
		const high = Math.floor((medianMinutes * (index + 1)) / total);
		const picked = low + Math.floor(random() * (high - low + 1));
		return {
			value: index === total - 1 ? medianMinutes : picked,
			lane: ((index * GOLDEN + random() * LANE_JITTER) % 1) * FULL_TURN,
			delay: (index / total) * DELAY_SPAN + random() * DELAY_JITTER,
			depth: random()
		};
	});
}
