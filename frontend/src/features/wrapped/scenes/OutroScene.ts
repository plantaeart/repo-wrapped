import { Graphics } from 'pixi.js';
import { buildFireworks } from '@/features/wrapped/scenes/buildFireworks';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';

const SEED = 99;
const WARMUP = 1.2;
const PERIOD = 5.6;
const RISE = 0.9;
const LIFE = 2.8;
const DRAG = 1.6;
const GRAVITY_SHARE = 0.06;
const TRAIL_POINTS = 9;
const TRAIL_STEP = 0.025;
const SPARK_RADIUS = 3;
const SPARK_TAIL = 0.12;
const FLASH_LIFE = 0.35;
const FLASH_SHARE = 0.09;
const HALF = 0.5;
const FLASH_ALPHA = 0.35;
const TWINKLE_BASE = 0.75;
const TWINKLE_DEPTH = 0.25;
const TAIL_ALPHA = 0.6;
const GLOW_SCALE = 3;
const GLOW_ALPHA = 0.12;
const RINGS = [
	{ speed: 1, size: 1, core: false },
	{ speed: 0.55, size: 0.7, core: true }
];
const CUBIC = 3;
const FADE_POWER = 1.5;
const TWINKLE = 18;

const easeOut = (value: number): number => 1 - (1 - value) ** CUBIC;

/** The scene of the Outro slide: fireworks rise from the bottom and burst into falling rings of sparks. */
export function createOutroScene(context: SceneContext): Scene {
	const { width, height, colors } = context;
	const base = plainScene(context);
	const bursts = buildFireworks(width, height, SEED);
	const palette = [colors.accent, colors.accent2, colors.ice, colors.text];
	const gravity = Math.min(width, height) * GRAVITY_SHARE;
	const graphics = new Graphics();
	base.container.addChild(graphics);

	const riseAt = (burst: (typeof bursts)[number], progress: number): { x: number; y: number } => {
		const eased = easeOut(Math.min(1, Math.max(0, progress)));
		return {
			x: burst.launchX + (burst.burstX - burst.launchX) * eased,
			y: height + (burst.burstY - height) * eased
		};
	};

	const update = (time: number): void => {
		graphics.clear();
		bursts.forEach((burst, index) => {
			const age = (((time + WARMUP - burst.delay) % PERIOD) + PERIOD) % PERIOD;
			if (time + WARMUP < burst.delay) return;
			const color = palette[index % palette.length] ?? colors.accent;
			if (age < RISE) {
				for (let point = 0; point < TRAIL_POINTS; point++) {
					const spot = riseAt(burst, age / RISE - point * TRAIL_STEP);
					graphics
						.circle(spot.x, spot.y, SPARK_RADIUS * (1 - point / TRAIL_POINTS))
						.fill({ color: colors.text, alpha: 1 - point / TRAIL_POINTS });
				}
				return;
			}
			const since = age - RISE;
			if (since > LIFE) return;
			if (since < FLASH_LIFE) {
				const flash = since / FLASH_LIFE;
				graphics
					.circle(burst.burstX, burst.burstY, Math.min(width, height) * FLASH_SHARE * flash)
					.fill({ color, alpha: FLASH_ALPHA * (1 - flash) });
			}
			const fade = (1 - since / LIFE) ** FADE_POWER;
			const twinkle = TWINKLE_BASE + TWINKLE_DEPTH * Math.sin(since * TWINKLE + index);
			const place = (when: number, angle: number, speed: number): { x: number; y: number } => {
				const reach = (speed * (1 - Math.exp(-when * DRAG))) / DRAG;
				return {
					x: burst.burstX + Math.cos(angle) * reach,
					y: burst.burstY + Math.sin(angle) * reach + HALF * gravity * when * when
				};
			};
			for (const ring of RINGS) {
				for (const { angle, speed } of burst.sparks) {
					const head = place(since, angle, speed * ring.speed);
					const tail = place(Math.max(0, since - SPARK_TAIL), angle, speed * ring.speed);
					graphics
						.moveTo(tail.x, tail.y)
						.lineTo(head.x, head.y)
						.stroke({ width: 1.5, color, alpha: fade * TAIL_ALPHA });
					graphics
						.circle(head.x, head.y, SPARK_RADIUS * GLOW_SCALE)
						.fill({ color, alpha: fade * GLOW_ALPHA });
					graphics
						.circle(head.x, head.y, SPARK_RADIUS * ring.size)
						.fill({ color: ring.core ? colors.text : color, alpha: fade * twinkle });
				}
			}
		});
	};
	update(0);
	return { container: base.container, update };
}
