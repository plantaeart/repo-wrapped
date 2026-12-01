import { Container, Graphics } from 'pixi.js';
import { buildDepthField } from '@/features/wrapped/scenes/buildDepthField';
import { glowDisc } from '@/features/wrapped/scenes/glowDisc';
import { mixColors } from '@/features/wrapped/scenes/mixColors';
import { placeGlow } from '@/features/wrapped/scenes/placeGlow';
import { radialFill } from '@/features/wrapped/scenes/radialFill';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';
import { seededRandom } from '@/shared/ui/seededRandom';

const STAR_SEED = 11;
const DUST_SEED = 23;
const EMBER_SEED = 41;
const SMOKE_SEED = 67;

const LAYERS = 3;
const SIDES = 2;
const HALF = 0.5;
const HALF_TURN = Math.PI;
const FULL_TURN = HALF_TURN + HALF_TURN;
const WHITE = 0xffffff;
// A glow is bright in the middle and fades out well before the edge, so it has no visible rim.
const GLOW_SHOULDER = { offset: 0.45, alpha: 0.4 };

// Sizes are shares of `unit` (the shorter canvas side), drifts are shares of the canvas per second.
const NEBULA = {
	rate: 0.05,
	swayX: 0.08,
	swayY: 0.06,
	breathe: 0.08,
	breatheRate: 2,
	flicker: 0.25,
	flickerRate: 3,
	litDecay: 0.8,
	litAlpha: 0.2,
	litTint: 0.7
};
const NEBULA_CLOUDS = [
	{ x: 0.18, y: 0.22, radius: 0.9, tone: 'accent2', alpha: 0.2, rate: 1, phase: 0 },
	{ x: 0.82, y: 0.3, radius: 0.8, tone: 'ice', alpha: 0.12, rate: 0.7, phase: 2 },
	{ x: 0.55, y: 0.85, radius: 1, tone: 'accent2', alpha: 0.16, rate: 0.9, phase: 4 },
	{ x: 0.92, y: 0.78, radius: 0.7, tone: 'ice', alpha: 0.1, rate: 1.3, phase: 1 }
] as const;
const STARS = {
	count: 170,
	pixel: 0.0016,
	drift: 0.0035,
	rise: 0.0008,
	baseAlpha: 0.3,
	layerAlpha: 0.25,
	floor: 0.35,
	period: 3.2,
	flare: 1.2,
	flareDecay: 1.5,
	iceMix: 0.5
};
const DUST = {
	count: 44,
	pixel: 0.004,
	drift: 0.012,
	rise: 0.006,
	sway: 0.012,
	swayRate: 0.35,
	alpha: 0.2
};
const EMBERS = {
	count: 110,
	pixel: 0.0036,
	rate: 0.07,
	rateStep: 0.08,
	rise: 1.2,
	start: 1.05,
	drift: 0.22,
	sway: 0.012,
	swayTurns: 5,
	flicker: 0.4,
	flickerRate: 2.5,
	alpha: 0.95,
	rampTime: 0.7,
	spreadSpeed: 2.6,
	hotMix: 0.5
};
const SMOKE = {
	clouds: 8,
	reach: 1.1,
	periodMin: 6,
	periodSpread: 3,
	delaySpread: 2.5,
	sizeMin: 0.4,
	sizeSpread: 0.3,
	grow: 1.1,
	liftMax: 0.35,
	yJitter: 0.36,
	alpha: 0.34,
	lit: 0.6,
	squash: 0.7
};
const DIM = { x: 0.18, y: 0.9, reachX: 0.62, reachY: 0.55, alpha: 0.85 };

const fract = (value: number): number => value - Math.floor(value);
const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const wave = (time: number): number => HALF + HALF * Math.sin(time * FULL_TURN);

/**
 * The cataclysm's full-canvas background: drifting nebula glows, a three-layer starfield and dust that never stop,
 * then, after the impact, embers and smoke clouds rolling out across the screen while the nebula flares with its light.
 */
export function createImpactBackdrop(
	{ width, height, colors }: SceneContext,
	impact: { x: number; y: number; time: number }
): Scene {
	const unit = Math.min(width, height);
	const container = new Container();
	const glowFill = radialFill(WHITE, [
		[0, 1],
		[GLOW_SHOULDER.offset, GLOW_SHOULDER.alpha],
		[1, 0]
	]);
	const additiveGlow = (): Graphics => {
		const glow = glowDisc(glowFill);
		glow.blendMode = 'add';
		return glow;
	};

	const nebula = NEBULA_CLOUDS.map((cloud) => ({ ...cloud, glow: additiveGlow() }));

	const stars = buildDepthField(STARS.count, LAYERS, STAR_SEED);
	const dust = buildDepthField(DUST.count, LAYERS, DUST_SEED);
	const embers = buildDepthField(EMBERS.count, LAYERS, EMBER_SEED);
	const starColors = [
		mixColors(colors.text, colors.ice, STARS.iceMix),
		mixColors(colors.text, colors.ice, STARS.iceMix * HALF),
		colors.text
	];
	const hotEmber = mixColors(colors.accent, colors.text, EMBERS.hotMix);

	const smokeRandom = seededRandom(SMOKE_SEED);
	const smoke = Array.from({ length: SMOKE.clouds }, (_, index) => ({
		side: index % SIDES === 0 ? 1 : -1,
		period: SMOKE.periodMin + smokeRandom() * SMOKE.periodSpread,
		delay: smokeRandom() * SMOKE.delaySpread,
		size: SMOKE.sizeMin + smokeRandom() * SMOKE.sizeSpread,
		lift: smokeRandom() * SMOKE.liftMax,
		yShift: (smokeRandom() - HALF) * SMOKE.yJitter,
		glow: glowDisc(glowFill)
	}));

	const starLayer = new Graphics();
	const dustLayer = new Graphics();
	const emberLayer = new Graphics();
	emberLayer.blendMode = 'add';
	// Darkens the lower-left corner, where the slide's text sits.
	const dim = glowDisc(glowFill);
	container.addChild(
		...nebula.map(({ glow }) => glow),
		starLayer,
		dustLayer,
		...smoke.map(({ glow }) => glow),
		emberLayer,
		dim
	);
	placeGlow(
		dim,
		width * DIM.x,
		height * DIM.y,
		width * DIM.reachX,
		DIM.alpha,
		colors.to,
		(height * DIM.reachY) / (width * DIM.reachX)
	);

	return {
		container,
		update(time) {
			const since = time - impact.time;
			const lit = since >= 0 ? Math.exp(-since * NEBULA.litDecay) : 0;

			nebula.forEach(({ glow, x, y, radius, tone, alpha, rate, phase }) => {
				const turn = time * NEBULA.rate * rate * FULL_TURN + phase;
				const breathe = 1 + NEBULA.breathe * Math.sin(turn * NEBULA.breatheRate);
				placeGlow(
					glow,
					width * (x + Math.sin(turn) * NEBULA.swayX),
					height * (y + Math.cos(turn) * NEBULA.swayY),
					unit * radius * breathe,
					alpha * (1 + NEBULA.flicker * Math.sin(turn * NEBULA.flickerRate)) +
						lit * NEBULA.litAlpha,
					mixColors(colors[tone], colors.accent, lit * NEBULA.litTint)
				);
			});

			const flare = since >= 0 ? STARS.flare * Math.exp(-since * STARS.flareDecay) : 0;
			starLayer.clear();
			stars.forEach((star) => {
				const x = fract(star.x - time * STARS.drift * star.speed) * width;
				const y = fract(star.y + time * STARS.rise * star.speed) * height;
				const twinkle = STARS.floor + (1 - STARS.floor) * wave(time / STARS.period + star.phase);
				const alpha = (STARS.baseAlpha + star.layer * STARS.layerAlpha) * twinkle * (1 + flare);
				starLayer
					.circle(x, y, unit * STARS.pixel * star.size)
					.fill({ color: starColors[star.layer] ?? colors.text, alpha: clamp01(alpha) });
			});

			dustLayer.clear();
			dust.forEach((mote) => {
				const x =
					fract(
						mote.x -
							time * DUST.drift * mote.speed +
							Math.sin(time * DUST.swayRate + mote.phase * FULL_TURN) * DUST.sway
					) * width;
				const y = fract(mote.y - time * DUST.rise * mote.speed) * height;
				dustLayer.circle(x, y, unit * DUST.pixel * mote.size).fill({
					color: colors.ice,
					alpha: DUST.alpha * (HALF + wave(time / STARS.period + mote.phase))
				});
			});

			smoke.forEach(({ glow, side, period, delay, size, lift, yShift }) => {
				const age = (since - delay) / period;
				glow.visible = age >= 0;
				if (age < 0) return;
				const phase = fract(age);
				const reach = side > 0 ? width - impact.x : impact.x;
				placeGlow(
					glow,
					impact.x + side * phase * (reach + unit * SMOKE.reach * size),
					impact.y + (yShift - lift * phase) * unit,
					unit * size * (1 + phase * SMOKE.grow),
					SMOKE.alpha * Math.sin(phase * HALF_TURN),
					mixColors(colors.muted, colors.accent, (1 - phase) * SMOKE.lit),
					SMOKE.squash
				);
			});

			emberLayer.clear();
			if (since < 0) return;
			embers.forEach((ember, index) => {
				const progress = fract(since * (EMBERS.rate + ember.speed * EMBERS.rateStep) + ember.phase);
				const x =
					(ember.x - progress * EMBERS.drift * ember.speed) * width +
					Math.sin(progress * EMBERS.swayTurns * FULL_TURN + index) * EMBERS.sway * unit;
				const y = (EMBERS.start - progress * EMBERS.rise) * height;
				// Embers light up in a wave that travels out from the crater.
				const reached = clamp01(
					(since - Math.hypot(x - impact.x, y - impact.y) / (unit * EMBERS.spreadSpeed)) /
						EMBERS.rampTime
				);
				const flicker =
					1 -
					EMBERS.flicker +
					EMBERS.flicker * wave(time * EMBERS.flickerRate + ember.phase * index);
				emberLayer.circle(x, y, unit * EMBERS.pixel * ember.size).fill({
					color: ember.layer === LAYERS - 1 ? hotEmber : colors.accent,
					alpha: EMBERS.alpha * Math.sin(progress * HALF_TURN) * reached * flicker
				});
			});
		}
	};
}
