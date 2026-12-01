import { Graphics } from 'pixi.js';
import { buildCommitRain } from '@/features/wrapped/scenes/buildCommitRain';
import { CommitDropKind } from '@/features/wrapped/scenes/commitDropKind';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';
import type { components } from '@/shared/api/schema';

const SMOOTH_A = 3;
const SMOOTH_B = 2;
const SEED = 4242;
const DROP_LIMIT = 230;
const ADDITION_COLOR_INDEX = 1;
const DELETION_COLOR_INDEX = 3;
const X_MIN = 0.04;
const X_SPAN = 0.94;
const TEXT_ZONE = 0.45;
const TEXT_ALPHA = 0.35;
const REST = 0.7;
const SPLASH = 0.5;
const SPLASH_RADIUS_SHARE = 0.035;
const LEVEL_BASE = 0.1;
const LEVEL_GROWTH = 0.13;
const LEVEL_RATE = 0.25;
const PILE_FROM = 0.3;
const PILE_TO = 0.9;
const PILE_FLOOR = 0.2;
const WAVE_SIZE = 0.006;
const WAVE_FREQUENCY = 9;
const WAVE_SPEED = 1.4;
const PILE_STEPS = 48;
const LINE_WIDTH = 2;
const HEAD_RADIUS = 2.4;
const TAIL_SPLIT = 0.45;
const GLOW_WIDTH = 7;
const GLOW_ALPHA = 0.18;
const PILE_ALPHA = 0.3;
const HIT_ALPHA = 0.8;
const TAIL_ALPHA = 0.25;
const BODY_ALPHA = 0.7;
const RED_DAMP = 2;
const INTRO_WARMUP = 1.2;

const smooth = (from: number, to: number, value: number): number => {
	const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
	return t * t * (SMOOTH_A - SMOOTH_B * t);
};

/** The scene of the Overview slide: additions and deletions rain down and pile up into a glowing waterline. */
export function createOverviewScene(
	context: SceneContext,
	data: components['schemas']['OverviewData']
): Scene {
	const { width, height, colors } = context;
	const base = plainScene(context);
	const drops = buildCommitRain(data.additions, data.deletions, DROP_LIMIT, SEED);
	const graphics = new Graphics();
	base.container.addChild(graphics);
	const green = colors.languages[ADDITION_COLOR_INDEX] ?? colors.accent;
	const red = colors.languages[DELETION_COLOR_INDEX] ?? colors.accent2;

	const update = (time: number): void => {
		const level = height * (LEVEL_BASE + LEVEL_GROWTH * (1 - Math.exp(-time * LEVEL_RATE)));
		const surface = (x: number): number =>
			height -
			level * (PILE_FLOOR + (1 - PILE_FLOOR) * smooth(PILE_FROM, PILE_TO, x / width)) -
			Math.sin((x / width) * WAVE_FREQUENCY + time * WAVE_SPEED) * height * WAVE_SIZE;
		graphics.clear();

		for (const drop of drops) {
			const x = width * (X_MIN + drop.x * X_SPAN);
			const ground = surface(x);
			const fall = ground / (drop.speed * height);
			const rest = fall + SPLASH + REST;
			const age = time + INTRO_WARMUP - drop.delay * (1 - Math.exp(-time));
			if (age < 0) continue;
			const phase = age % rest;
			const color = drop.kind === CommitDropKind.Addition ? green : red;
			const dim = x < width * TEXT_ZONE ? TEXT_ALPHA : 1;
			if (phase < fall) {
				const head = phase * drop.speed * height;
				const tail = Math.max(0, head - drop.length * height);
				const mid = tail + (head - tail) * TAIL_SPLIT;
				graphics
					.moveTo(x, tail)
					.lineTo(x, mid)
					.stroke({ width: LINE_WIDTH, color, alpha: TAIL_ALPHA * dim });
				graphics
					.moveTo(x, mid)
					.lineTo(x, head)
					.stroke({ width: LINE_WIDTH, color, alpha: BODY_ALPHA * dim });
				graphics.circle(x, head, HEAD_RADIUS).fill({ color, alpha: dim });
			} else if (phase < fall + SPLASH) {
				const progress = (phase - fall) / SPLASH;
				graphics
					.circle(x, ground, progress * Math.min(width, height) * SPLASH_RADIUS_SHARE)
					.stroke({ width: 1, color, alpha: HIT_ALPHA * (1 - progress) * dim });
			}
		}

		const line: Array<[number, number]> = [];
		for (let step = 0; step <= PILE_STEPS; step++) {
			const x = (step / PILE_STEPS) * width;
			line.push([x, surface(x)]);
		}
		graphics
			.poly([...line.flat(), width, height, 0, height])
			.fill({ color: green, alpha: PILE_ALPHA });
		graphics
			.poly([...line.flat(), width, height, 0, height])
			.fill({ color: red, alpha: PILE_ALPHA / RED_DAMP });
		graphics
			.poly(line.flat(), false)
			.stroke({ width: GLOW_WIDTH, color: green, alpha: GLOW_ALPHA });
		graphics
			.poly(line.flat(), false)
			.stroke({ width: LINE_WIDTH, color: colors.text, alpha: HIT_ALPHA });
	};
	update(0);
	return { container: base.container, update };
}
