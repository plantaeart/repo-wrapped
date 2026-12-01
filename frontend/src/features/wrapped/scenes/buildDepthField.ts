import type { DepthParticle } from '@/features/wrapped/scenes/depthParticle';
import { seededRandom } from '@/shared/ui/seededRandom';

const FAR_SIZE = 0.6;
const SIZE_STEP = 0.7;
const FAR_SPEED = 0.25;
const SPEED_STEP = 0.5;
const JITTER = 0.4;

/**
 * A field of particles (embers, stars, dust) spread over `layers` depth layers, `count` in all. Layer 0 is the
 * farthest: nearer layers are larger and faster, which is what makes the field look deep when it drifts.
 * Positions are shares of the canvas, so the field fits any size; one seed always gives the same field.
 */
export function buildDepthField(count: number, layers: number, seed: number): DepthParticle[] {
	const random = seededRandom(seed);
	return Array.from({ length: count }, (_, index) => {
		const layer = index % layers;
		return {
			layer,
			x: random(),
			y: random(),
			size: FAR_SIZE + layer * SIZE_STEP + random() * JITTER,
			speed: FAR_SPEED + layer * SPEED_STEP + random() * JITTER,
			phase: random()
		};
	});
}
