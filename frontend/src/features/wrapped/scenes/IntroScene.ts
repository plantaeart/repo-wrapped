import { Graphics } from 'pixi.js';
import { buildIntroParticles } from '@/features/wrapped/scenes/buildIntroParticles';
import { introRingCenter } from '@/features/wrapped/scenes/introRingCenter';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';

const TWO = 2;
const FULL_TURN = Math.PI * TWO;
const SEED = 20240101;
const PARTICLE_COUNT = 130;
const RING_SHARE = 0.22;
const FLIGHT = 1.8;
const SETTLE = 2.7;
const SPIN = 0.18;
const BREATH_SPEED = 1.3;
const BREATH_SIZE = 0.025;
const DOT_SHARE = 0.0042;
const HALO_LAYERS = 7;
const HALO_STEP_SHARE = 0.012;
const HALO_ALPHA = 0.035;
const RING_ALPHA = 0.35;
const RING_WIDTH_SHARE = 0.0025;
const SPARK_COUNT = 3;
const SPARK_SPEED = 0.7;
const SPARK_TAIL = 14;
const SPARK_TAIL_STEP = 0.07;
const SPARK_SIZE_SHARE = 0.008;
const WOBBLE = 0.012;
const WOBBLE_SPEED = 3;
const DOT_BASE_ALPHA = 0.35;
const DOT_ALPHA_GAIN = 0.6;
const PAIR = 2;
const CUBIC = 3;
const HALF_FIRST_FRAME = 0.35;

const easeOut = (value: number): number => 1 - (1 - value) ** CUBIC;

/** The scene of the Intro slide: scattered dust gathers into a glowing, slowly turning ring. */
export function createIntroScene(context: SceneContext): Scene {
	const { width, height, colors } = context;
	const base = plainScene(context);
	const shorter = Math.min(width, height);
	const radius = shorter * RING_SHARE;
	const center = introRingCenter(width, height);
	const particles = buildIntroParticles(PARTICLE_COUNT, width, height, radius, SEED);
	const graphics = new Graphics();
	base.container.addChild(graphics);

	const update = (time: number): void => {
		const settled = Math.max(0, time - SETTLE);
		const spin = settled * SPIN;
		const breath = 1 + Math.sin(time * BREATH_SPEED) * BREATH_SIZE * Math.min(1, settled);
		const arrival = easeOut(Math.min(1, time / (FLIGHT + HALF_FIRST_FRAME)));
		graphics.clear();

		for (let layer = HALO_LAYERS; layer > 0; layer--) {
			graphics
				.circle(center.x, center.y, radius * breath + layer * shorter * HALO_STEP_SHARE)
				.fill({ color: colors.accent2, alpha: HALO_ALPHA * arrival });
		}
		graphics.circle(center.x, center.y, radius * breath).stroke({
			width: shorter * RING_WIDTH_SHARE,
			color: colors.ice,
			alpha: RING_ALPHA * arrival
		});

		const cos = Math.cos(spin);
		const sin = Math.sin(spin);
		particles.forEach(({ start, target, delay }, index) => {
			const progress = easeOut(Math.min(1, Math.max(0, (time - delay) / FLIGHT)));
			const wobble = (1 - progress) * shorter * WOBBLE * Math.sin(time * WOBBLE_SPEED + index);
			const x = start.x + (target.x - start.x) * progress + wobble - center.x;
			const y = start.y + (target.y - start.y) * progress - wobble - center.y;
			const px = center.x + (x * cos - y * sin) * (1 + (breath - 1) * progress);
			const py = center.y + (x * sin + y * cos) * (1 + (breath - 1) * progress);
			const color = index % PAIR === 0 ? colors.accent : colors.ice;
			graphics
				.circle(px, py, shorter * DOT_SHARE * (1 + progress))
				.fill({ color, alpha: DOT_BASE_ALPHA + DOT_ALPHA_GAIN * progress });
		});

		for (let spark = 0; spark < SPARK_COUNT; spark++) {
			const angle = (spark / SPARK_COUNT) * FULL_TURN + settled * SPARK_SPEED;
			for (let tail = SPARK_TAIL; tail >= 0; tail--) {
				const back = angle - tail * SPARK_TAIL_STEP;
				graphics
					.circle(
						center.x + Math.cos(back) * radius * breath,
						center.y + Math.sin(back) * radius * breath,
						shorter * SPARK_SIZE_SHARE * (1 - tail / (SPARK_TAIL + 1))
					)
					.fill({
						color: colors.text,
						alpha: Math.min(1, settled) * (1 - tail / (SPARK_TAIL + 1))
					});
			}
		}
	};
	update(0);
	return { container: base.container, update };
}
