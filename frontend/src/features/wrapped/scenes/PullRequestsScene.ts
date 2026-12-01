import { Graphics, type Text } from 'pixi.js';
import { buildDepthField } from '@/features/wrapped/scenes/buildDepthField';
import { buildMinuteStream } from '@/features/wrapped/scenes/buildMinuteStream';
import { buildWarpStreaks } from '@/features/wrapped/scenes/buildWarpStreaks';
import { mixColors } from '@/features/wrapped/scenes/mixColors';
import { overshoot } from '@/features/wrapped/scenes/overshoot';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import { BRAKE_SECONDS, speedProfile, warpDistance } from '@/features/wrapped/scenes/speedProfile';
import { easeOut } from '@/features/wrapped/slides/easeOut';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';
import { SCENE_WEIGHT_NORMAL, sceneText } from '@/features/wrapped/stage/sceneText';
import type { components } from '@/shared/api/schema';
import { MINUTES_PER_HOUR } from '@/shared/constants/slides';
import { durationParts } from '@/shared/format/formatDuration';
import { formatNumber } from '@/shared/format/formatNumber';

const SEED = 2024;
const STREAK_COUNT = 200;
const MINUTE_COUNT = 14;
const MINUTE_SUFFIX = 'min';
const OPENED_UNIT = 'opened';
const STAR_COUNT = 90;
const STAR_LAYERS = 3;
const STAR_SEED = 77;
const STAR_RADIUS = 0.8;
const STAR_DRIFT = 0.004;
const STAR_TWINKLE = 1.6;
const STAR_ALPHA = 0.25;
const STAR_ALPHA_RANGE = 0.5;
const FULL_TURN = Math.PI + Math.PI;
const HALF = 0.5;
const CENTER_X = 0.62;
const CENTER_Y = 0.45;
const REACH = 0.75;
const SPIN = 0.03;
const HORIZON_MIN = 0.06;
const HORIZON_MAX = 0.26;
const PHASE_GOLDEN = 0.618;
const SCROLL = 1.6;
const RATE_MIN = 0.5;
const RATE_RANGE = 1;
const DEPTH_ALPHA_MIN = 0.4;
const DEPTH_ALPHA_RANGE = 0.6;
const FADE_EDGE = 0.15;
const REST_ALPHA = 0.4;
const LONG_STREAK = 1.1;
const REST_LENGTH = 3;
const LENGTH_POWER = 1.5;
const WIDTH_MIN = 0.6;
const WIDTH_RANGE = 1.4;
const WIDTH_GROWTH = 0.5;
const BLUR_WIDTH = 3;
const BLUR_ALPHA = 0.2;
const BRIGHTEN = 0.55;
const FRINGE_EVERY = 4;
const FRINGE_ANGLE = 0.012;
const FRINGE_ALPHA = 0.7;
const TUNNEL_RINGS = 14;
const TUNNEL_SCROLL = 0.35;
const TUNNEL_REACH = 0.9;
const TUNNEL_POWER = 2;
const TUNNEL_ALPHA = 0.4;
const TUNNEL_WIDTH_MIN = 0.8;
const TUNNEL_WIDTH_RANGE = 3.2;
const BLOOM_LAYERS = 9;
const BLOOM_STEP = 0.5;
const BLOOM_ALPHA = 0.04;
const GLOW_REST = 0.55;
const BREATH = 0.15;
const BREATH_RATE = 1.1;
const DARK_MIX = 0.6;
const DARK_LAYERS = 6;
const DARK_STEP = 0.1;
const DARK_ALPHA = 0.22;
const RIM_GLOW_WIDTH = 14;
const RIM_GLOW_ALPHA = 0.18;
const RIM_WIDTH = 5;
const RIM_ALPHA = 0.55;
const RIM_CORE_WIDTH = 2;
const LENS_SCALE = 1.18;
const LENS_ALPHA = 0.4;
const FLARE_WIDTH = 0.32;
const FLARE_HEIGHT = 0.012;
const FLARE_REST = 0.5;
const FLARE_LAYERS = 4;
const FLARE_ALPHA = 0.05;
const FIGURE_SIZE = 0.3;
const FIGURE_LIFT = 0.03;
const LABEL_SIZE = 0.055;
const LABEL_DROP = 0.2;
const LABEL_FADE = 0.5;
const LABEL_RISE = 0.02;
const LABEL_ALPHA = 0.85;
const TINY = 0.04;
const BIG = 2.2;
const FLY_SECONDS = 1.6;
const FLY_POWER = 2;
const APPEAR_SECONDS = 0.3;
const LAND_AT = 2.05;
const GHOSTS = 4;
const GHOST_STEP = 0.12;
const GHOST_ALPHA = 0.45;
const STRETCH = 0.5;
const COUNTER_SIZE = 0.05;
const COUNTER_LIFE = 1.3;
const COUNTER_LIFE_GAIN = 0.5;
const COUNTER_REACH = 0.9;
const COUNTER_SCALE_MIN = 0.3;
const COUNTER_SCALE_GAIN = 1.6;
const COUNTER_SCALE_POWER = 1.5;
const COUNTER_STRETCH = 0.6;
const COUNTER_IN = 0.15;
const COUNTER_OUT = 0.25;
const COUNTER_ALPHA = 0.9;
const COUNTER_DEPTH_ALPHA = 0.5;
const FLASH_LIFE = 0.7;
const FLASH_RADIUS = 0.3;
const FLASH_ALPHA = 0.09;
const FLASH_LAYERS = 8;
const PULSE_LIFE = 1.4;
const PULSE_GROWTH = 0.4;
const PULSE_ALPHA = 0.8;
const PULSE_WIDTH = 2.5;
const PULSE_LAG = 0.18;
const SHADE_LAYERS = 16;
const SHADE_X = 0.1;
const SHADE_Y = 0.95;
const SHADE_WIDTH = 0.6;
const SHADE_HEIGHT = 0.5;
const SHADE_DARKEN = 0.45;
const SHADE_ALPHA = 0.06;

const fract = (value: number): number => value - Math.floor(value);
const clamp01 = (value: number): number => Math.min(Math.max(value, 0), 1);
const SQUARE = 2;

/** The scene of the PullRequests slide: a wormhole rushing at the viewer; the median merge time flies out of it, brakes and lands. */
export function createPullRequestsScene(
	context: SceneContext,
	data: components['schemas']['PullRequestsData']
): Scene {
	const { width, height, colors } = context;
	const scene = plainScene(context);
	const streaks = buildWarpStreaks(STREAK_COUNT, SEED);
	const stars = buildDepthField(STAR_COUNT, STAR_LAYERS, STAR_SEED);
	const merged = data.merged > 0;
	const medianMinutes = merged ? Math.round(data.medianMergeHours * MINUTES_PER_HOUR) : 0;
	const stream = buildMinuteStream(medianMinutes, MINUTE_COUNT, SEED);
	const mergedShare = data.opened > 0 ? data.merged / data.opened : 0;
	const parts = merged
		? durationParts(data.medianMergeHours)
		: { count: data.opened, unit: OPENED_UNIT };
	const centerX = width * CENTER_X;
	const centerY = height * CENTER_Y;
	const reach = Math.hypot(width, height) * REACH;
	const shorter = Math.min(width, height);
	const travel = warpDistance(BRAKE_SECONDS);
	const dark = mixColors(colors.from, 0, DARK_MIX);

	const starField = new Graphics();
	const field = new Graphics();
	const core = new Graphics();
	const shade = new Graphics();
	const counters: Text[] = stream.map(({ value }) =>
		sceneText(`${formatNumber(value)} ${MINUTE_SUFFIX}`, {
			size: height * COUNTER_SIZE,
			color: colors.ice,
			weight: SCENE_WEIGHT_NORMAL,
			alpha: 0
		})
	);
	const figureText = formatNumber(parts.count);
	const ghosts = Array.from({ length: GHOSTS }, () =>
		sceneText(figureText, { size: height * FIGURE_SIZE, color: colors.accent, alpha: 0 })
	);
	const figure = sceneText(figureText, {
		size: height * FIGURE_SIZE,
		color: colors.text,
		alpha: 0
	});
	const label = sceneText(parts.unit, {
		size: height * LABEL_SIZE,
		color: colors.ice,
		weight: SCENE_WEIGHT_NORMAL,
		alpha: 0
	});
	scene.container.addChild(starField, field, core, ...counters, shade, ...ghosts, figure, label);

	// Static: the lower-left corner, where the slide's own text sits, fades into the dark.
	const shadeColor = mixColors(mixColors(colors.from, colors.to, HALF), 0, SHADE_DARKEN);
	for (let layer = 1; layer <= SHADE_LAYERS; layer += 1) {
		shade
			.ellipse(
				width * SHADE_X,
				height * SHADE_Y,
				(width * SHADE_WIDTH * layer) / SHADE_LAYERS,
				(height * SHADE_HEIGHT * layer) / SHADE_LAYERS
			)
			.fill({ color: shadeColor, alpha: SHADE_ALPHA });
	}

	const drawStreaks = (time: number, speed: number, horizon: number): void => {
		const distance = warpDistance(time);
		const spin = time * SPIN;
		const alphaBase = REST_ALPHA + (1 - REST_ALPHA) * speed;
		for (let ring = 0; ring < TUNNEL_RINGS; ring += 1) {
			const along = fract(ring / TUNNEL_RINGS + distance * TUNNEL_SCROLL);
			const fade = Math.min(along / FADE_EDGE, (1 - along) / FADE_EDGE, 1);
			field
				.circle(
					centerX,
					centerY,
					horizon + (reach * TUNNEL_REACH - horizon) * along ** TUNNEL_POWER
				)
				.stroke({
					width: TUNNEL_WIDTH_MIN + TUNNEL_WIDTH_RANGE * along,
					color: ring % SQUARE === 0 ? colors.accent : colors.ice,
					alpha: TUNNEL_ALPHA * fade * alphaBase
				});
		}
		for (const [index, streak] of streaks.entries()) {
			const along = fract(
				index * PHASE_GOLDEN + distance * SCROLL * (RATE_MIN + streak.depth * RATE_RANGE)
			);
			const head = horizon + (reach - horizon) * along * along;
			const tail = Math.max(
				head - (REST_LENGTH + reach * LONG_STREAK * streak.length * speed ** LENGTH_POWER * along),
				horizon
			);
			const fade = Math.min(along / FADE_EDGE, (1 - along) / FADE_EDGE, 1);
			const alpha = alphaBase * fade * (DEPTH_ALPHA_MIN + DEPTH_ALPHA_RANGE * streak.depth);
			const angle = streak.angle + spin;
			const cos = Math.cos(angle);
			const sin = Math.sin(angle);
			const base = streak.hue < mergedShare ? colors.accent : colors.ice;
			const strokeWidth = (WIDTH_MIN + WIDTH_RANGE * streak.depth) * (WIDTH_GROWTH + along);
			field
				.moveTo(centerX + cos * tail, centerY + sin * tail)
				.lineTo(centerX + cos * head, centerY + sin * head);
			field.stroke({
				width: strokeWidth + BLUR_WIDTH * speed,
				color: base,
				alpha: alpha * BLUR_ALPHA,
				cap: 'round'
			});
			field
				.moveTo(centerX + cos * tail, centerY + sin * tail)
				.lineTo(centerX + cos * head, centerY + sin * head);
			field.stroke({
				width: strokeWidth,
				color: mixColors(base, colors.text, speed * BRIGHTEN),
				alpha,
				cap: 'round'
			});
			if (index % FRINGE_EVERY !== 0) continue;
			const fringe = angle + FRINGE_ANGLE;
			field
				.moveTo(centerX + Math.cos(fringe) * tail, centerY + Math.sin(fringe) * tail)
				.lineTo(centerX + Math.cos(fringe) * head, centerY + Math.sin(fringe) * head)
				.stroke({ width: strokeWidth, color: colors.accent2, alpha: alpha * FRINGE_ALPHA * speed });
		}
	};

	const drawCore = (time: number, speed: number, horizon: number): void => {
		const glow =
			(GLOW_REST + (1 - GLOW_REST) * speed) *
			(1 + BREATH * (1 - speed) * Math.sin(time * BREATH_RATE));
		for (let layer = BLOOM_LAYERS; layer >= 1; layer -= 1) {
			core
				.circle(centerX, centerY, horizon * (1 + layer * BLOOM_STEP))
				.fill({ color: colors.accent, alpha: BLOOM_ALPHA * glow });
		}
		for (let layer = DARK_LAYERS; layer >= 1; layer -= 1) {
			core
				.circle(centerX, centerY, horizon * (1 + (layer - DARK_LAYERS) * DARK_STEP))
				.fill({ color: dark, alpha: DARK_ALPHA });
		}
		core
			.circle(centerX, centerY, horizon)
			.stroke({ width: RIM_GLOW_WIDTH, color: colors.accent, alpha: RIM_GLOW_ALPHA * glow });
		core
			.circle(centerX, centerY, horizon)
			.stroke({ width: RIM_WIDTH, color: colors.ice, alpha: RIM_ALPHA * glow });
		core
			.circle(centerX, centerY, horizon)
			.stroke({ width: RIM_CORE_WIDTH, color: colors.text, alpha: Math.min(glow, 1) });
		core
			.circle(centerX, centerY, horizon * LENS_SCALE)
			.stroke({ width: RIM_CORE_WIDTH, color: colors.accent2, alpha: LENS_ALPHA * glow });
		const flare = width * FLARE_WIDTH * (FLARE_REST + (1 - FLARE_REST) * speed);
		for (let layer = 1; layer <= FLARE_LAYERS; layer += 1) {
			core
				.ellipse(
					centerX,
					centerY,
					(flare * layer) / FLARE_LAYERS,
					(shorter * FLARE_HEIGHT * layer) / FLARE_LAYERS
				)
				.fill({ color: colors.text, alpha: FLARE_ALPHA * glow });
		}
		const age = time - LAND_AT;
		if (age < 0) return;
		const flash = 1 - age / FLASH_LIFE;
		if (flash > 0) {
			for (let layer = 1; layer <= FLASH_LAYERS; layer += 1) {
				core
					.circle(centerX, centerY, (shorter * FLASH_RADIUS * layer) / FLASH_LAYERS)
					.fill({ color: colors.text, alpha: FLASH_ALPHA * flash * flash });
			}
		}
		for (const [pulse, color] of [colors.accent, colors.accent2].entries()) {
			const progress = (age - pulse * PULSE_LAG) / PULSE_LIFE;
			if (progress < 0 || progress > 1) continue;
			core
				.circle(centerX, centerY, horizon + shorter * PULSE_GROWTH * easeOut(progress))
				.stroke({ width: PULSE_WIDTH, color, alpha: PULSE_ALPHA * (1 - progress) });
		}
	};

	const placeFigure = (time: number, speed: number): void => {
		const flying = time < FLY_SECONDS;
		const scale = flying
			? TINY + (BIG - TINY) * (time / FLY_SECONDS) ** FLY_POWER
			: BIG + (1 - BIG) * overshoot((time - FLY_SECONDS) / (BRAKE_SECONDS - FLY_SECONDS));
		const y = centerY - height * FIGURE_LIFT;
		const alpha = clamp01(time / APPEAR_SECONDS);
		// The braking warp alone would leave the flight past the camera sharp: the rush also grows as the figure closes in.
		const blur = Math.min(speed + (flying ? (time / FLY_SECONDS) ** SQUARE : 0), 1);
		const stretch = 1 + STRETCH * blur;
		for (const [index, ghost] of ghosts.entries()) {
			const size = scale * (1 - GHOST_STEP * (index + 1) * blur);
			ghost.position.set(centerX, y);
			ghost.scale.set(size * stretch, size);
			ghost.alpha = alpha * GHOST_ALPHA * blur * (1 - index / GHOSTS);
		}
		figure.position.set(centerX, y);
		figure.scale.set(scale * stretch, scale);
		figure.alpha = alpha;
		const arrived = easeOut(clamp01((time - LAND_AT) / LABEL_FADE));
		label.position.set(centerX, centerY + height * (LABEL_DROP + LABEL_RISE * (1 - arrived)));
		label.alpha = LABEL_ALPHA * arrived;
	};

	const placeCounters = (time: number, horizon: number): void => {
		for (const [index, counter] of counters.entries()) {
			const { lane, delay, depth } = stream[index] ?? { lane: 0, delay: 0, depth: 0 };
			const progress = (time - delay) / (COUNTER_LIFE - COUNTER_LIFE_GAIN * depth);
			counter.visible = progress > 0 && progress < 1;
			if (!counter.visible) continue;
			const radius = horizon + reach * COUNTER_REACH * progress * progress;
			const angle = lane + time * SPIN;
			const scale =
				COUNTER_SCALE_MIN +
				COUNTER_SCALE_GAIN * (HALF + HALF * depth) * progress ** COUNTER_SCALE_POWER;
			counter.position.set(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
			counter.scale.set(scale * (1 + COUNTER_STRETCH * progress), scale);
			counter.alpha =
				COUNTER_ALPHA *
				Math.min(progress / COUNTER_IN, (1 - progress) / COUNTER_OUT, 1) *
				(COUNTER_DEPTH_ALPHA + (1 - COUNTER_DEPTH_ALPHA) * depth);
		}
	};

	scene.update = (time) => {
		const speed = speedProfile(time);
		const horizon =
			shorter *
			(HORIZON_MIN + (HORIZON_MAX - HORIZON_MIN) * Math.min(warpDistance(time) / travel, 1));
		starField.clear();
		field.clear();
		core.clear();
		for (const star of stars) {
			starField
				.circle(
					fract(star.x - time * STAR_DRIFT * star.speed) * width,
					star.y * height,
					star.size * STAR_RADIUS
				)
				.fill({
					color: colors.text,
					alpha:
						STAR_ALPHA +
						STAR_ALPHA_RANGE *
							HALF *
							(1 + Math.sin(time * STAR_TWINKLE * star.speed + star.phase * FULL_TURN))
				});
		}
		drawStreaks(time, speed, horizon);
		drawCore(time, speed, horizon);
		placeCounters(time, horizon);
		placeFigure(time, speed);
	};
	scene.update(0);
	return scene;
}
