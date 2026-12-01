import { Graphics } from 'pixi.js';
import { createStreakBackdrop } from '@/features/wrapped/scenes/streakBackdrop';
import { flameHeight } from '@/features/wrapped/scenes/flameHeight';
import { mixColors } from '@/features/wrapped/scenes/mixColors';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import { easeOut } from '@/features/wrapped/slides/easeOut';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';
import { sceneText } from '@/features/wrapped/stage/sceneText';
import type { components } from '@/shared/api/schema';
import { seededRandom } from '@/shared/ui/seededRandom';

const EMBER_SEED = 1210;
const EMBER_COUNT = 48;
const CENTER_X = 0.68;
const BASE_Y = 0.95;
const FULL_HEIGHT = 0.95;
const WIDTH_OF_HEIGHT = 0.3;
const WIDTH_OF_CANVAS = 0.11;
const GROW_TIME = 2;
const GROW_FROM = 0.35;
const SEGMENTS = 22;
const BULB = 0.55;
const SWAY = 0.35;
const SWAY_SPEED = 3.1;
const SWAY_WAVE = 3;
const EDGE_WOBBLE = 0.06;
const EDGE_SPEED = 7;
const EDGE_WAVE = 9;
const FLICKER = 0.07;
const FLICKER_SPEED = 4.3;
const GLOW_LAYERS = 7;
const GLOW_ALPHA = 0.045;
const GLOW_WIDTH = 3.2;
const GLOW_FLATTEN = 0.22;
const EMBER_CYCLE = 5;
const EMBER_RISE = 1.15;
const EMBER_DRIFT = 0.45;
const EMBER_SIZE = 0.011;
const EMBER_ALPHA = 0.85;
const EMBER_MIN = 0.5;
const FULL_TURN = Math.PI + Math.PI;
const HALF = 0.5;
const SIGNED_SPAN = 2;
const HOT = 0.6;
const SHELL = 0.55;
const COUNT_TIME = 2;
const NUMBER_HEIGHT = 0.3;
const NUMBER_SIZE_OF_HEIGHT = 0.3;
const NUMBER_WIDTH_OF_FLAME = 1.7;
const DIGIT_WIDTH = 0.6;
const NUMBER_PULSE = 0.05;
const STROKE_OF_SIZE = 0.12;
const STROKE_ALPHA = 0.6;

// Side tongues are shorter and thinner than the main one; the phase keeps them from moving in lockstep.
const TONGUES = [
	{ offset: -0.95, height: 0.42, width: 0.55, phase: 1.3 },
	{ offset: 0.9, height: 0.5, width: 0.6, phase: 4.1 },
	{ offset: -0.5, height: 0.72, width: 0.8, phase: 2.2 },
	{ offset: 0.48, height: 0.78, width: 0.8, phase: 5.4 },
	{ offset: 0, height: 1, width: 1, phase: 0 }
];

type Tongue = (typeof TONGUES)[number];

/** The scene of the LongestStreak slide: a flame whose height follows the streak, over an animated heat-glow, haze, embers and vignette background. */
export function createLongestStreakScene(
	context: SceneContext,
	data: components['schemas']['LongestStreakData']
): Scene {
	const { width, height, colors } = context;
	const scene = plainScene(context);
	const random = seededRandom(EMBER_SEED);
	const embers = Array.from({ length: EMBER_COUNT }, () => ({
		phase: random(),
		offset: (random() - HALF) * SIGNED_SPAN,
		drift: (random() - HALF) * SIGNED_SPAN,
		size: EMBER_MIN + random()
	}));
	const centerX = width * CENTER_X;
	const baseY = height * BASE_Y;
	const full = height * FULL_HEIGHT * flameHeight(data.days);
	const flameWidth = Math.min(width * WIDTH_OF_CANVAS, full * WIDTH_OF_HEIGHT);
	const layers = [
		{ color: mixColors(colors.accent, colors.accent2, SHELL), alpha: 0.8, width: 1, height: 1 },
		{ color: colors.accent, alpha: 0.95, width: 0.72, height: 0.84 },
		{ color: mixColors(colors.accent, colors.text, HOT), alpha: 1, width: 0.4, height: 0.62 }
	];
	const backdrop = createStreakBackdrop(context);
	const glow = new Graphics();
	const flame = new Graphics();
	const sparks = new Graphics();
	sparks.blendMode = 'add';
	const digits = String(data.days).length;
	const numberSize = Math.min(
		full * NUMBER_SIZE_OF_HEIGHT,
		(flameWidth * NUMBER_WIDTH_OF_FLAME) / (digits * DIGIT_WIDTH)
	);
	const number = sceneText('0', { size: numberSize, color: colors.text });
	number.style.stroke = {
		color: colors.to,
		width: numberSize * STROKE_OF_SIZE,
		alpha: STROKE_ALPHA,
		join: 'round'
	};
	number.position.set(centerX, baseY - full * NUMBER_HEIGHT);
	scene.container.addChild(backdrop.container, glow, flame, sparks, number);

	const tongue = (t: Tongue, layer: (typeof layers)[number], time: number, grow: number) => {
		const reach =
			full *
			grow *
			t.height *
			layer.height *
			(1 + Math.sin(time * FLICKER_SPEED + t.phase) * FLICKER);
		const half = flameWidth * t.width * layer.width;
		const left: number[] = [];
		const right: number[] = [];
		for (let i = 0; i <= SEGMENTS; i += 1) {
			const s = i / SEGMENTS;
			const y = baseY - s * reach;
			const bulge = Math.sin(Math.PI * s ** BULB);
			const sway =
				Math.sin(time * SWAY_SPEED + t.phase + s * SWAY_WAVE) * flameWidth * SWAY * s * s;
			const wobble =
				Math.sin(time * EDGE_SPEED + t.phase + s * EDGE_WAVE) * flameWidth * EDGE_WOBBLE * s;
			const x = centerX + t.offset * flameWidth + sway;
			left.push(x - half * bulge + wobble, y);
			right.unshift(x + half * bulge - wobble, y);
		}
		flame.poly([...left, ...right]).fill({ color: layer.color, alpha: layer.alpha });
	};

	const draw = (time: number) => {
		backdrop.update(time);
		const grow = Math.min(1, GROW_FROM + (1 - GROW_FROM) * (time / GROW_TIME));
		glow.clear();
		for (let i = 1; i <= GLOW_LAYERS; i += 1) {
			const radius = flameWidth * GLOW_WIDTH * (i / GLOW_LAYERS) * grow;
			glow
				.ellipse(centerX, baseY, radius, radius * GLOW_FLATTEN)
				.fill({ color: colors.accent, alpha: GLOW_ALPHA });
			glow
				.ellipse(centerX, baseY - radius * GLOW_FLATTEN, radius * HALF, radius)
				.fill({ color: colors.accent2, alpha: GLOW_ALPHA * HALF });
		}
		flame.clear();
		for (const layer of layers) {
			for (const t of TONGUES) {
				tongue(t, layer, time, grow);
			}
		}
		number.text = String(Math.round(data.days * easeOut(Math.min(1, time / COUNT_TIME))));
		number.scale.set(grow * (1 + Math.sin(time * FLICKER_SPEED) * NUMBER_PULSE));
		sparks.clear();
		for (const e of embers) {
			const life = (time / EMBER_CYCLE + e.phase) % 1;
			const x =
				centerX +
				e.offset * flameWidth * HALF +
				Math.sin(life * FULL_TURN + e.offset) * flameWidth * EMBER_DRIFT * e.drift;
			const y = baseY - life * full * grow * EMBER_RISE;
			sparks
				.circle(x, y, height * EMBER_SIZE * e.size * (1 - life))
				.fill({ color: colors.accent, alpha: EMBER_ALPHA * Math.sin(life * Math.PI) });
		}
	};

	draw(0);
	return { container: scene.container, update: draw };
}
