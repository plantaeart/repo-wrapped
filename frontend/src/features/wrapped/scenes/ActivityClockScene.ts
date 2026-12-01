import { Graphics } from 'pixi.js';
import { buildClockNumerals } from '@/features/wrapped/scenes/buildClockNumerals';
import { buildPolarBars } from '@/features/wrapped/scenes/buildPolarBars';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';
import {
	SCENE_WEIGHT_BOLD,
	SCENE_WEIGHT_NORMAL,
	sceneText
} from '@/features/wrapped/stage/sceneText';
import type { components } from '@/shared/api/schema';

const HALF_TURN = Math.PI;
const FULL_TURN = HALF_TURN + HALF_TURN;
const HALVES = 2;
const QUARTER_TURN = HALF_TURN / HALVES;
const NUMERAL_DIGITS = 2;
const RING_SHARES = { inner: 0.36, middle: 0.68, outer: 1 };
const GLOW_SCALES = { wide: 2.6, medium: 1.9, narrow: 1.4 };
const ELASTIC_THIRDS = 3;

// Layout: fractions of the canvas, the clock sits right of the slide text and above it on narrow screens.
// The width and height shares bound the whole face including the numerals.
const CLOCK = {
	maxWidthShare: 0.45,
	maxHeightShare: 0.42,
	rightMarginShare: 0.05,
	centerYShare: 0.47,
	innerShare: 0.36,
	tickGapShare: 0.06,
	tickLengthShare: 0.04,
	majorTickLengthShare: 0.08,
	barWidthShare: 0.5,
	numeralRadiusShare: 1.26,
	faceReachShare: 1.36
};

// On a portrait canvas the slide text takes the lower half, so the face is smaller and higher.
const PORTRAIT = { maxHeightShare: 0.2, centerYShare: 0.26 };

// Numeral sizes are shares of the dial radius.
const NUMERAL = {
	size: 0.095,
	majorSize: 0.13,
	peakSize: 0.155,
	alpha: 0.55,
	majorAlpha: 0.95,
	appear: 0.5,
	fadeShare: 0.6,
	startScale: 0.3,
	pulseGrow: 0.1
};

// Timeline in seconds.
const TIME = {
	sweep: 2.4,
	barGrow: 0.9,
	pulsePeriod: 2.4,
	shimmerPeriod: 5
};

const LOOK = {
	guideAlpha: 0.16,
	tickAlpha: 0.3,
	majorTickAlpha: 0.55,
	discLayers: 6,
	discAlpha: 0.1,
	barAlpha: 0.78,
	barFloor: 0.55,
	shimmer: 0.12,
	glowAlpha: 0.14,
	haloShare: 0.07,
	trailSteps: 12,
	trailSpan: 0.7,
	trailAlpha: 0.22,
	handAlpha: 0.9,
	handWidth: 3,
	hubShare: 0.04,
	pulseRings: 2,
	pulseRingGrow: 0.1,
	tipDotShare: 0.45
};

const ELASTIC = { decay: 7, shift: 0.75, period: FULL_TURN / ELASTIC_THIRDS };
const EASE_OUT_POWER = 3;
const HALF = 0.5;
const MIN_BAR_LENGTH = 0.5;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

const easeOutElastic = (value: number): number =>
	value <= 0 || value >= 1
		? clamp01(value)
		: Math.exp(-ELASTIC.decay * value) *
				Math.sin((value * ELASTIC.decay - ELASTIC.shift) * ELASTIC.period) +
			1;

const easeInOutSine = (value: number): number => HALF * (1 - Math.cos(Math.PI * value));
const inverseEaseInOutSine = (progress: number): number => Math.acos(1 - progress / HALF) / Math.PI;
const easeOut = (value: number): number => 1 - (1 - value) ** EASE_OUT_POWER;

/** The activity slide's polar clock: 24 hourly bars growing as a hand sweeps once and settles on the peak hour. */
export function createActivityClockScene(
	context: SceneContext,
	data: components['schemas']['ActivityClockData']
): Scene {
	const { colors, width, height } = context;
	const scene = plainScene(context);
	const portrait = height > width;
	const face = Math.min(
		width * CLOCK.maxWidthShare,
		height * (portrait ? PORTRAIT.maxHeightShare : CLOCK.maxHeightShare)
	);
	const outer = face / CLOCK.faceReachShare;
	const cx = width - face - width * CLOCK.rightMarginShare;
	const cy = height * (portrait ? PORTRAIT.centerYShare : CLOCK.centerYShare);
	const inner = outer * CLOCK.innerShare;
	const bars = buildPolarBars(data.hours, data.peakHour, inner, outer - inner);
	const peak = bars.find((bar) => bar.peak);
	const peakAngle = peak?.angle ?? 0;
	const totalAngle = FULL_TURN + peakAngle;
	const barWidth = ((FULL_TURN * inner) / bars.length) * CLOCK.barWidthShare;
	const toScreen = (turn: number): number => turn - QUARTER_TURN;
	const point = (turn: number, radius: number) => ({
		x: cx + Math.cos(toScreen(turn)) * radius,
		y: cy + Math.sin(toScreen(turn)) * radius
	});

	const guides = new Graphics();
	for (let layer = 1; layer <= LOOK.discLayers; layer += 1) {
		guides
			.circle(cx, cy, (inner * (LOOK.discLayers + 1 - layer)) / LOOK.discLayers)
			.fill({ color: colors.accent2, alpha: LOOK.discAlpha });
	}
	Object.values(RING_SHARES).forEach((share) => {
		guides
			.circle(cx, cy, outer * share)
			.stroke({ width: 1, color: colors.ice, alpha: LOOK.guideAlpha });
	});
	const numerals = buildClockNumerals(data.peakHour);
	bars.forEach((bar, index) => {
		const major = numerals[index]?.major ?? false;
		const start = point(bar.angle, outer * (1 + CLOCK.tickGapShare));
		const end = point(
			bar.angle,
			outer *
				(1 + CLOCK.tickGapShare + (major ? CLOCK.majorTickLengthShare : CLOCK.tickLengthShare))
		);
		guides
			.moveTo(start.x, start.y)
			.lineTo(end.x, end.y)
			.stroke({
				width: major ? LOOK.handWidth - 1 : 1,
				color: colors.ice,
				alpha: major ? LOOK.majorTickAlpha : LOOK.tickAlpha,
				cap: 'round'
			});
	});

	const glow = new Graphics();
	glow.blendMode = 'add';
	const barLayer = new Graphics();
	const hand = new Graphics();
	const labels = numerals.map((numeral) => {
		const size =
			outer * (numeral.peak ? NUMERAL.peakSize : numeral.major ? NUMERAL.majorSize : NUMERAL.size);
		const label = sceneText(String(numeral.hour).padStart(NUMERAL_DIGITS, '0'), {
			size,
			color: numeral.peak ? colors.accent : numeral.major ? colors.text : colors.ice,
			weight: numeral.peak || numeral.major ? SCENE_WEIGHT_BOLD : SCENE_WEIGHT_NORMAL
		});
		const place = point(numeral.angle, outer * CLOCK.numeralRadiusShare);
		label.position.set(place.x, place.y);
		label.alpha = 0;
		label.scale.set(0);
		return {
			label,
			numeral,
			alpha: numeral.peak || numeral.major ? NUMERAL.majorAlpha : NUMERAL.alpha
		};
	});
	scene.container.addChild(guides, glow, barLayer, hand, ...labels.map(({ label }) => label));

	// A bar starts growing when the hand passes its hour during the first turn.
	const barStart = (angle: number): number =>
		inverseEaseInOutSine(Math.min(1, angle / totalAngle)) * TIME.sweep;

	return {
		container: scene.container,
		update(time) {
			const handAngle = totalAngle * easeInOutSine(clamp01(time / TIME.sweep));
			const settled = clamp01((time - TIME.sweep) / TIME.pulsePeriod);
			const pulse = HALF + HALF * Math.sin((time / TIME.pulsePeriod) * FULL_TURN);
			glow.clear();
			barLayer.clear();
			hand.clear();

			bars.forEach((bar) => {
				const grown = easeOutElastic(clamp01((time - barStart(bar.angle)) / TIME.barGrow));
				const shimmer =
					1 -
					LOOK.shimmer *
						(HALF + HALF * Math.sin((time / TIME.shimmerPeriod) * FULL_TURN + bar.hour));
				const length = Math.max(MIN_BAR_LENGTH, bar.length * grown);
				const from = point(bar.angle, bar.inner);
				const to = point(bar.angle, bar.inner + length);
				if (bar.peak) {
					const strength = clamp01(grown) * (1 + settled * HALF * pulse);
					Object.values(GLOW_SCALES).forEach((scale) => {
						glow
							.moveTo(from.x, from.y)
							.lineTo(to.x, to.y)
							.stroke({
								width: barWidth * scale,
								color: colors.accent,
								alpha: LOOK.glowAlpha * strength,
								cap: 'round'
							});
					});
					glow
						.circle(to.x, to.y, outer * LOOK.haloShare * (1 + HALF * pulse))
						.fill({ color: colors.accent, alpha: LOOK.glowAlpha * strength });
				}
				const ratio = bar.length / Math.max(1, outer - inner);
				barLayer
					.moveTo(from.x, from.y)
					.lineTo(to.x, to.y)
					.stroke({
						width: barWidth,
						color: bar.peak ? colors.accent : colors.ice,
						alpha: bar.peak
							? 1
							: LOOK.barAlpha * (LOOK.barFloor + (1 - LOOK.barFloor) * ratio) * shimmer,
						cap: 'round'
					});
			});

			labels.forEach(({ label, numeral, alpha }) => {
				const elapsed = clamp01((time - barStart(numeral.angle)) / NUMERAL.appear);
				const pop = NUMERAL.startScale + (1 - NUMERAL.startScale) * easeOutElastic(elapsed);
				const beat = numeral.peak ? 1 + NUMERAL.pulseGrow * settled * pulse : 1;
				label.alpha = alpha * clamp01(elapsed / NUMERAL.fadeShare);
				label.scale.set(elapsed > 0 ? pop * beat : 0);
			});

			if (time < TIME.sweep) {
				for (let step = LOOK.trailSteps; step >= 1; step -= 1) {
					const back = (step / LOOK.trailSteps) * LOOK.trailSpan;
					const speed = Math.sin(Math.PI * clamp01(time / TIME.sweep));
					hand
						.moveTo(cx, cy)
						.arc(
							cx,
							cy,
							outer,
							toScreen(handAngle - back),
							toScreen(handAngle - back + LOOK.trailSpan / LOOK.trailSteps)
						)
						.closePath()
						.fill({
							color: colors.accent2,
							alpha: LOOK.trailAlpha * speed * (1 - (step - 1) / LOOK.trailSteps)
						});
				}
			}
			const tip = point(handAngle, outer);
			hand
				.moveTo(cx, cy)
				.lineTo(tip.x, tip.y)
				.stroke({ width: LOOK.handWidth, color: colors.text, alpha: LOOK.handAlpha, cap: 'round' })
				.circle(cx, cy, outer * LOOK.hubShare)
				.fill({ color: colors.accent });
			if (settled > 0) {
				for (let ring = 0; ring < LOOK.pulseRings; ring += 1) {
					const phase = (time / TIME.pulsePeriod + ring / LOOK.pulseRings) % 1;
					const peakTip = point(peakAngle, outer);
					hand
						.circle(peakTip.x, peakTip.y, outer * LOOK.pulseRingGrow * easeOut(phase))
						.stroke({ width: 2, color: colors.accent, alpha: (1 - phase) * settled });
				}
			}
		}
	};
}
