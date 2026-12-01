import { Container, type FillGradient, Graphics } from 'pixi.js';
import { buildDepthField } from '@/features/wrapped/scenes/buildDepthField';
import { mixColors } from '@/features/wrapped/scenes/mixColors';
import { radialFill } from '@/features/wrapped/scenes/radialFill';
import { easeOut } from '@/features/wrapped/slides/easeOut';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';

const SEED = 1210;
const EMBER_COUNT = 120;
const DEPTH_LAYERS = 3;
const BUILD_TIME = 2;
const BUILD_FROM = 0.3;
const FULL_TURN = Math.PI + Math.PI;
const GOLDEN = 0.618034;
const DISC_RADIUS = 100;
const HALF = 0.5;

const FLOOR_COUNT = 7;
const FLOOR_REACH = 0.26;
const FLOOR_FLATTEN = 0.7;
const FLOOR_BASE = 0.9;
const FLOOR_LEFT_SHARE = 0.55;
const FLOOR_PERIOD = 4.1;
const FLOOR_PERIOD_STEP = 1.31;
const FLOOR_PULSE = 0.28;
const FLOOR_SIZE_PULSE = 0.12;
const FLOOR_FLICKER = 0.12;
const FLOOR_FLICKER_RATE = 9.1;
const ORANGE_SLOT = 5;
const FLOOR_SHELL = 0.1;

const HAZE_COUNT = 6;
const HAZE_PERIOD = 9.7;
const HAZE_PERIOD_STEP = 2.37;
const HAZE_FROM = 0.98;
const HAZE_SPAN = 0.78;
const HAZE_WIDTH = 0.55;
const HAZE_THICKNESS = 0.045;
const HAZE_THICKNESS_STEP = 0.012;
const HAZE_THICKNESS_KINDS = 3;
const HAZE_ALPHA = 0.1;
const HAZE_WAVE = 0.5;
const HAZE_WAVE_STEP = 0.37;
const HAZE_WANDER = 0.18;
const HAZE_STRETCH = 0.2;
const HAZE_TINT = 0.35;

const EMBER_RISE = 0.12;
const EMBER_SIZE = 0.0065;
const EMBER_SWAY = 0.007;
const EMBER_MARGIN = 0.05;
const EMBER_SWAY_RATE = 0.6;
const EMBER_SWAY_STEP = 0.5;
const EMBER_FLICKER = 0.35;
const EMBER_FLICKER_RATE = 6;
const EMBER_FLICKER_STEP = 4;
const EMBER_SHRINK = 0.5;
const EMBER_HALO = 2.5;
const EMBER_HALO_ALPHA = 0.22;
const EMBER_HOT = 0.5;
const PAIR = 2;
const LAP_SHIFT = 0.37;

const VIGNETTE_CLEAR = 0.6;
const VIGNETTE_ALPHA = 1;
const VIGNETTE_BREATH = 0.15;
const VIGNETTE_RATE = 0.7;
const VIGNETTE_RATE_2 = 1.9;
const RIM_ALPHA = 0.22;
const RIM_CLEAR = 0.85;
const RIM_BREATH = 0.3;
const RIM_RATE = 0.9;
const RIM_RATE_2 = 2.3;

const SHADE_X = 0.2;
const SHADE_Y = 0.85;
const SHADE_REACH_X = 0.42;
const SHADE_REACH_Y = 0.4;
const SHADE_ALPHA = 0.75;

const disc = (fill: FillGradient): Graphics => new Graphics().circle(0, 0, DISC_RADIUS).fill(fill);

/**
 * The full-canvas background of the LongestStreak slide: a heat-glow floor, heat-haze bands, three depth layers of
 * embers and a breathing vignette. Every loop mixes periods that do not divide each other, so it never visibly repeats.
 */
export function createStreakBackdrop({ width, height, colors }: SceneContext): Scene {
	const container = new Container();
	// The palette's orange (language 6) is the one real orange; the floor glow leans on it, with a little violet at the rim.
	const orange = mixColors(
		colors.languages[ORANGE_SLOT] ?? colors.accent,
		colors.accent2,
		FLOOR_SHELL
	);
	const hazeColor = mixColors(colors.accent, colors.text, HAZE_TINT);
	const emberHot = mixColors(colors.accent, colors.text, EMBER_HOT);

	const orangeFill = radialFill(orange, [
		[0, 1],
		[1, 0]
	]);
	const yellowFill = radialFill(colors.accent, [
		[0, 1],
		[1, 0]
	]);
	const floor = Array.from({ length: FLOOR_COUNT }, (_, index) => {
		const x = index / (FLOOR_COUNT - 1);
		const glow = disc(index % PAIR ? yellowFill : orangeFill);
		glow.position.set(x * width, height);
		return {
			glow,
			x,
			strength: FLOOR_BASE * (FLOOR_LEFT_SHARE + (1 - FLOOR_LEFT_SHARE) * x),
			period: FLOOR_PERIOD + index * FLOOR_PERIOD_STEP,
			phase: (index * GOLDEN) % 1
		};
	});

	const hazeFill = radialFill(hazeColor, [
		[0, 1],
		[1, 0]
	]);
	const haze = Array.from({ length: HAZE_COUNT }, (_, index) => {
		const band = disc(hazeFill);
		return {
			band,
			period: HAZE_PERIOD + index * HAZE_PERIOD_STEP,
			phase: (index * GOLDEN) % 1,
			wave: HAZE_WAVE + index * HAZE_WAVE_STEP,
			thickness: HAZE_THICKNESS + (index % HAZE_THICKNESS_KINDS) * HAZE_THICKNESS_STEP
		};
	});

	const embers = new Graphics();
	const field = buildDepthField(EMBER_COUNT, DEPTH_LAYERS, SEED);

	const vignette = new Graphics().rect(0, 0, width, height).fill(
		radialFill(colors.to, [
			[0, 0],
			[VIGNETTE_CLEAR, 0],
			[1, 1]
		])
	);
	const rim = new Graphics().rect(0, 0, width, height).fill(
		radialFill(orange, [
			[0, 0],
			[RIM_CLEAR, 0],
			[1, 1]
		])
	);
	// Keeps the bottom-left text readable over the glow, haze and embers.
	const shade = disc(
		radialFill(colors.from, [
			[0, 1],
			[1, 0]
		])
	);
	shade.position.set(width * SHADE_X, height * SHADE_Y);
	shade.scale.set((width * SHADE_REACH_X) / DISC_RADIUS, (height * SHADE_REACH_Y) / DISC_RADIUS);
	shade.alpha = SHADE_ALPHA;

	container.addChild(
		...floor.map((f) => f.glow),
		...haze.map((h) => h.band),
		vignette,
		rim,
		embers,
		shade
	);

	const update = (time: number) => {
		const build = BUILD_FROM + (1 - BUILD_FROM) * easeOut(Math.min(1, time / BUILD_TIME));

		for (const f of floor) {
			const pulse = Math.sin((time / f.period + f.phase) * FULL_TURN);
			const flicker = Math.sin(time * FLOOR_FLICKER_RATE * (1 + f.phase) + f.phase * FULL_TURN);
			f.glow.alpha = build * f.strength * (1 + pulse * FLOOR_PULSE + flicker * FLOOR_FLICKER);
			const scale = (build * (1 + pulse * FLOOR_SIZE_PULSE)) / DISC_RADIUS;
			f.glow.scale.set(width * FLOOR_REACH * scale, width * FLOOR_REACH * FLOOR_FLATTEN * scale);
		}

		for (const h of haze) {
			const life = (time / h.period + h.phase) % 1;
			const wave = Math.sin(time * h.wave + h.phase * FULL_TURN);
			h.band.alpha = build * HAZE_ALPHA * Math.sin(life * Math.PI);
			h.band.position.set(
				width * (HALF + HAZE_WANDER * Math.sin(time * h.wave * HALF + h.phase * FULL_TURN * PAIR)),
				height * (HAZE_FROM - life * HAZE_SPAN)
			);
			h.band.scale.set(
				(width * HAZE_WIDTH * (1 + wave * HAZE_STRETCH)) / DISC_RADIUS,
				(height * h.thickness * (1 - wave * HAZE_STRETCH)) / DISC_RADIUS
			);
		}

		embers.clear();
		for (const p of field) {
			const cycle = time * EMBER_RISE * p.speed + p.phase;
			const life = cycle % 1;
			const x =
				((p.x + Math.floor(cycle) * LAP_SHIFT) % 1) * width +
				Math.sin(time * (EMBER_SWAY_RATE + p.speed * EMBER_SWAY_STEP) + p.phase * FULL_TURN) *
					width *
					EMBER_SWAY *
					(p.layer + 1);
			const y = height * (1 + EMBER_MARGIN - life * (1 + EMBER_MARGIN + EMBER_MARGIN));
			const flicker =
				1 +
				EMBER_FLICKER *
					Math.sin(
						time * (EMBER_FLICKER_RATE + p.phase * EMBER_FLICKER_STEP) + p.phase * FULL_TURN
					);
			const alpha =
				build *
				((p.layer + PAIR) / (DEPTH_LAYERS + 1)) *
				Math.sqrt(Math.sin(life * Math.PI)) *
				flicker;
			const radius = height * EMBER_SIZE * p.size * (1 - life * EMBER_SHRINK);
			const color = mixColors(orange, emberHot, p.layer / (DEPTH_LAYERS - 1));
			embers.circle(x, y, radius).fill({ color, alpha });
			if (p.layer === DEPTH_LAYERS - 1) {
				embers.circle(x, y, radius * EMBER_HALO).fill({ color, alpha: alpha * EMBER_HALO_ALPHA });
			}
		}

		vignette.alpha =
			VIGNETTE_ALPHA +
			VIGNETTE_BREATH * Math.sin(time * VIGNETTE_RATE) * Math.sin(time * VIGNETTE_RATE_2 + 1) -
			VIGNETTE_BREATH * HALF;
		rim.alpha =
			build *
			RIM_ALPHA *
			(1 - RIM_BREATH + RIM_BREATH * (Math.sin(time * RIM_RATE) + Math.sin(time * RIM_RATE_2 + 1)));
	};

	update(0);
	return { container, update };
}
