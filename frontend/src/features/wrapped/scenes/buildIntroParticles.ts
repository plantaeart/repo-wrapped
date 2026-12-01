import { introRingCenter } from '@/features/wrapped/scenes/introRingCenter';
import { seededRandom } from '@/shared/ui/seededRandom';

const TWO = 2;
const FULL_TURN = Math.PI * TWO;
const MAX_DELAY = 0.9;
const MIN_START_DISTANCE = 1;

/** Scattered start points, each paired with its place on a ring and a stagger delay in seconds. */
export function buildIntroParticles(
	count: number,
	width: number,
	height: number,
	ringRadius: number,
	seed: number
): Array<{ start: { x: number; y: number }; target: { x: number; y: number }; delay: number }> {
	const random = seededRandom(seed);
	const center = introRingCenter(width, height);
	return Array.from({ length: count }, (_unused, index) => {
		const angle = (index / count) * FULL_TURN;
		const target = {
			x: center.x + Math.cos(angle) * ringRadius,
			y: center.y + Math.sin(angle) * ringRadius
		};
		let start = { x: random() * width, y: random() * height };
		if (Math.hypot(start.x - target.x, start.y - target.y) < MIN_START_DISTANCE) {
			start = { x: target.x + MIN_START_DISTANCE, y: target.y };
		}
		return { start, target, delay: random() * MAX_DELAY };
	});
}
