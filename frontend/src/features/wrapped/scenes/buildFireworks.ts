import { seededRandom } from '@/shared/ui/seededRandom';

const TWO = 2;
const FULL_TURN = Math.PI * TWO;
const HALF = 0.5;
const BURST_COUNT = 7;
const SPARK_COUNT = 36;
const STAGGER = 0.7;
const JITTER = 0.3;
const MIN_X_SHARE = 0.12;
const X_SHARE_RANGE = 0.76;
const MIN_Y_SHARE = 0.1;
const Y_SHARE_RANGE = 0.32;
const LAUNCH_SPREAD = 0.1;
const MIN_SPEED_SHARE = 0.22;
const SPEED_SHARE_RANGE = 0.1;

/** Bursts, each launched from the bottom, exploding at a point, with sparks at equal angles; speeds in px/s. */
export function buildFireworks(
	width: number,
	height: number,
	seed: number
): Array<{
	launchX: number;
	burstX: number;
	burstY: number;
	delay: number;
	sparks: Array<{ angle: number; speed: number }>;
}> {
	const random = seededRandom(seed);
	const shorter = Math.min(width, height);
	return Array.from({ length: BURST_COUNT }, (_unused, index) => {
		const burstX = width * (MIN_X_SHARE + random() * X_SHARE_RANGE);
		const speed = shorter * (MIN_SPEED_SHARE + random() * SPEED_SHARE_RANGE);
		const offset = random() * Math.PI;
		return {
			launchX: burstX + (random() - HALF) * width * LAUNCH_SPREAD,
			burstX,
			burstY: height * (MIN_Y_SHARE + random() * Y_SHARE_RANGE),
			delay: index * STAGGER + random() * JITTER,
			sparks: Array.from({ length: SPARK_COUNT }, (_slot, spark) => ({
				angle: offset + (spark / SPARK_COUNT) * FULL_TURN,
				speed
			}))
		};
	});
}
