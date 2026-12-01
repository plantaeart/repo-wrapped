import { Container, Graphics } from 'pixi.js';
import { buildEjectedNumbers } from '@/features/wrapped/scenes/buildEjectedNumbers';
import { buildImpact } from '@/features/wrapped/scenes/buildImpact';
import { createImpactBackdrop } from '@/features/wrapped/scenes/createImpactBackdrop';
import { glowDisc } from '@/features/wrapped/scenes/glowDisc';
import { ImpactKind } from '@/features/wrapped/scenes/impactKind';
import { placeGlow } from '@/features/wrapped/scenes/placeGlow';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import { radialFill } from '@/features/wrapped/scenes/radialFill';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';
import { sceneText } from '@/features/wrapped/stage/sceneText';
import type { components } from '@/shared/api/schema';
import { formatNumber } from '@/shared/format/formatNumber';

const IMPACT_SEED = 31;

const HALF_TURN = Math.PI;
const FULL_TURN = HALF_TURN + HALF_TURN;
const HALF = 0.5;
const EASE_POWER = 3;
const BOOST = 2;
const FIGURE_SEED = 5;
const ADDED_SIGN = '+';
const REMOVED_SIGN = '\u2212';
const GREEN_LANGUAGE = 1;
const PINK_LANGUAGE = 3;
const WHITE = 0xffffff;
// A glow is bright in the middle and fades out well before the edge, so it has no visible rim.
const GLOW_SHOULDER = { offset: 0.4, alpha: 0.45 };

// Layout, as shares of the shorter canvas side (`unit`) unless it says otherwise.
const PLACE = {
	impactXShare: 0.62,
	impactYShare: 0.5,
	// On a portrait canvas the slide text takes the lower half, so the crater sits higher.
	portraitImpactYShare: 0.34,
	// The meteor enters just above the top edge and flies down-left at this slope (across per down).
	startMargin: 0.06,
	startSlope: 0.6,
	tail: 1.1,
	headRadius: 0.04,
	ground: 0.4,
	crater: 0.2,
	approachReach: 0.6,
	shockTilt: 0.55,
	// Past the farthest side edge, so the rings leave the screen.
	shockMargin: 1.08
};

const TIME = {
	impact: 1.1,
	flightPower: 1.6,
	flashDecay: 8,
	flashWarmDecay: 4,
	burstDecay: 2.2,
	fireGrow: 0.35,
	shake: 0.8,
	shockDuration: 1.6,
	shockDelay: 0.18,
	craterGrow: 0.4,
	debrisLife: 2,
	pulsePeriod: 3
};

const LOOK = {
	flashWhite: 0.7,
	flashWarm: 0.4,
	fireRadius: 0.38,
	fireStart: 0.3,
	fireAlpha: 0.85,
	fireRise: 0.12,
	fireCore: 0.5,
	fireCoreAlpha: 0.9,
	tailAlpha: 0.28,
	coreAlpha: 0.95,
	sparkCount: 16,
	sparkJitter: 0.04,
	sparkWave: 90,
	haloAlpha: 0.22,
	haloReach: 7,
	innerHaloReach: 3,
	haloGlow: 0.6,
	innerHaloGlow: 0.85,
	shockRings: 3,
	shockWidth: 0.014,
	shockAlpha: 0.8,
	shockFill: 0.07,
	targetAlpha: 0.35,
	targetStart: 0.45,
	craterShade: 0.6,
	rimAlpha: 0.6,
	rimWidth: 0.006,
	glowAlpha: 0.28,
	glowSwing: 0.12,
	haze: 0.14,
	hazeReach: 3.2,
	hazeTilt: 0.6,
	coreScale: 0.6
};

const DEBRIS = {
	speed: 1.4,
	gravity: 1.1,
	drag: 0.9,
	size: 0.018,
	streak: 0.06,
	streakAlpha: 0.5,
	fadeFrom: 0.15,
	sparkSpeed: 1.7,
	sparkLife: 1.2,
	sparkSize: 0.5,
	sparkEvery: 2
};

// The ejected figures: sizes and distances are shares of `unit`, velocities share `unit` per second.
const FIGURE = {
	size: 0.19,
	smallerShare: 0.82,
	gap: 0.02,
	marginShare: 0.03,
	gravity: 2.6,
	restitution: 0.45,
	bounces: 2,
	drag: 6,
	restLift: 0.6,
	popTime: 0.25,
	popStart: 0.3,
	settleTime: 0.6,
	bob: 0.008,
	bobPeriod: 3.2,
	glowAlpha: 0.22,
	glowSwing: 0.5,
	glowReach: 0.75,
	glowTilt: 0.5,
	pulseGrow: 0.04
};

// The foreground shakes with this; the backdrop follows by a share of it, which reads as depth.
const SHAKE = { amplitude: 0.03, frequency: 60, backdrop: 0.3 };

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const easeOut = (value: number): number => 1 - (1 - value) ** EASE_POWER;
const wave = (time: number, period: number): number =>
	HALF + HALF * Math.sin((time / period) * FULL_TURN);

/** The biggest commit as a meteor: it streaks in from the top right, hits with a screen-wide flash and shockwaves, and leaves a glowing crater under a drifting nebula, embers and smoke. */
export function createBiggestCommitScene(
	context: SceneContext,
	data: components['schemas']['BiggestCommitData']
): Scene {
	const { colors, width, height } = context;
	const scene = plainScene(context);
	const unit = Math.min(width, height);
	const ix = width * PLACE.impactXShare;
	const iy = height * (height > width ? PLACE.portraitImpactYShare : PLACE.impactYShare);
	const startY = -unit * PLACE.startMargin;
	const startX = ix + (iy - startY) * PLACE.startSlope;
	const flight = { x: ix - startX, y: iy - startY };
	const flightLength = Math.hypot(flight.x, flight.y);
	const dir = { x: flight.x / flightLength, y: flight.y / flightLength };
	const normal = { x: -dir.y, y: dir.x };
	const craterRadius = unit * PLACE.crater;
	const shockReach = Math.max(ix, width - ix) * PLACE.shockMargin;
	const ringColors = [colors.text, colors.accent, colors.accent2];
	const green = colors.languages[GREEN_LANGUAGE] ?? colors.accent;
	const pink = colors.languages[PINK_LANGUAGE] ?? colors.accent2;
	const kindColor = { [ImpactKind.ADDITION]: green, [ImpactKind.DELETION]: pink };
	const { debris } = buildImpact(data.additions, data.deletions, IMPACT_SEED);

	const backdrop = createImpactBackdrop(context, { x: ix, y: iy, time: TIME.impact });
	const glowFill = radialFill(WHITE, [
		[0, 1],
		[GLOW_SHOULDER.offset, GLOW_SHOULDER.alpha],
		[1, 0]
	]);
	const additiveGlow = (): Graphics => {
		const glow = glowDisc(glowFill);
		glow.blendMode = 'add';
		glow.alpha = 0;
		return glow;
	};
	const additiveFlash = (color: number): Graphics => {
		const rect = new Graphics().rect(0, 0, width, height).fill(color);
		rect.blendMode = 'add';
		rect.alpha = 0;
		return rect;
	};

	const world = new Container();
	const craterHaze = additiveGlow();
	const crater = new Graphics();
	const fireOuter = additiveGlow();
	const fireCore = additiveGlow();
	const shock = new Graphics();
	const debrisLayer = new Graphics();
	const meteorHalo = additiveGlow();
	const meteorGlow = additiveGlow();
	const meteor = new Graphics();
	const flashWhite = additiveFlash(colors.text);
	const flashWarm = additiveFlash(colors.accent);
	debrisLayer.blendMode = 'add';
	meteor.blendMode = 'add';
	world.addChild(
		craterHaze,
		crater,
		fireOuter,
		fireCore,
		shock,
		debrisLayer,
		meteorHalo,
		meteorGlow,
		meteor
	);
	scene.container.addChild(backdrop.container, world, flashWarm, flashWhite);

	const [added, removed] = buildEjectedNumbers(data.additions, data.deletions, FIGURE_SEED);
	const groundY = iy;
	const figures = [added, removed].map((figure) => {
		const isAdded = figure.kind === ImpactKind.ADDITION;
		const other = isAdded ? removed : added;
		const label = sceneText(`${isAdded ? ADDED_SIGN : REMOVED_SIGN}${formatNumber(figure.value)}`, {
			size: unit * FIGURE.size * (figure.value >= other.value ? 1 : FIGURE.smallerShare),
			color: kindColor[figure.kind]
		});
		const room = isAdded
			? width * (1 - FIGURE.marginShare) - ix - unit * FIGURE.gap
			: ix - unit * FIGURE.gap - width * FIGURE.marginShare;
		label.alpha = 0;
		return { figure, label, isAdded, room, natural: label.width, glow: additiveGlow() };
	});
	// One shared scale keeps the two figures in proportion while both fit their side of the crater.
	const fit = Math.min(1, ...figures.map(({ room, natural }) => room / natural));
	const gravity = FIGURE.gravity * unit;
	const flying = figures.map(({ figure, label, isAdded, natural, glow }, index) => {
		const side = isAdded ? 1 : -1;
		const launch = -figure.vy * unit;
		let airtime = 0;
		for (
			let bounce = 0, speed = launch;
			bounce <= FIGURE.bounces;
			bounce += 1, speed *= FIGURE.restitution
		) {
			airtime += speed / (HALF * gravity);
		}
		return {
			figure,
			label,
			glow,
			launch,
			airtime,
			phase: index * HALF_TURN,
			drag: FIGURE.drag * Math.abs(figure.vx),
			restX: ix + side * (unit * FIGURE.gap + natural * fit * HALF),
			restY: groundY - label.height * fit * FIGURE.restLift
		};
	});
	const labelLayer = new Container();
	world.addChild(...flying.map(({ glow }) => glow), labelLayer);
	labelLayer.addChild(...flying.map(({ label }) => label));

	/** Height above the ground after `age` seconds of arcs that each bounce back with a share of the last speed. */
	const heightAt = (age: number, launch: number): number => {
		let remaining = age;
		let speed = launch;
		for (let bounce = 0; bounce <= FIGURE.bounces; bounce += 1) {
			const duration = speed / (HALF * gravity);
			if (remaining < duration) return speed * remaining - HALF * gravity * remaining * remaining;
			remaining -= duration;
			speed *= FIGURE.restitution;
		}
		return 0;
	};

	const drawFigures = (time: number, since: number) => {
		flying.forEach(({ figure, label, glow, launch, airtime, phase, drag, restX, restY }) => {
			if (since < 0) return;
			const travel =
				since >= airtime ? 1 : (1 - Math.exp(-drag * since)) / (1 - Math.exp(-drag * airtime));
			const settled = easeOut(clamp01((since - airtime) / FIGURE.settleTime));
			const pulse = wave(time + phase, FIGURE.bobPeriod);
			const pop = easeOut(clamp01(since / FIGURE.popTime));
			const turn = clamp01(since / airtime);
			const x = ix + (restX - ix) * travel;
			const y =
				restY -
				heightAt(since, launch) +
				Math.sin(((time + phase) / FIGURE.bobPeriod) * FULL_TURN) * FIGURE.bob * unit * settled;
			const scale =
				fit *
				(FIGURE.popStart + (1 - FIGURE.popStart) * pop) *
				(1 + FIGURE.pulseGrow * pulse * settled);
			label.position.set(x, y);
			label.scale.set(scale);
			label.alpha = pop;
			label.rotation = figure.spin * since * (1 - turn) ** BOOST;
			placeGlow(
				glow,
				x,
				y,
				label.width * FIGURE.glowReach,
				FIGURE.glowAlpha * pop * (1 + FIGURE.glowSwing * pulse * settled),
				kindColor[figure.kind],
				FIGURE.glowTilt
			);
		});
	};

	const drawMeteor = (progress: number) => {
		meteor.clear();
		const head = { x: startX + flight.x * progress, y: startY + flight.y * progress };
		const radius = unit * PLACE.headRadius;
		const tail = unit * PLACE.tail * (HALF + HALF * progress);
		const end = { x: head.x - dir.x * tail, y: head.y - dir.y * tail };
		[
			{ width: 2.4, color: colors.accent2, alpha: LOOK.tailAlpha },
			{ width: 1.5, color: colors.accent, alpha: LOOK.tailAlpha * BOOST },
			{ width: HALF, color: colors.text, alpha: LOOK.coreAlpha }
		].forEach((layer) => {
			const spread = radius * layer.width;
			meteor
				.poly([
					head.x + normal.x * spread,
					head.y + normal.y * spread,
					end.x,
					end.y,
					head.x - normal.x * spread,
					head.y - normal.y * spread
				])
				.fill({ color: layer.color, alpha: layer.alpha });
		});
		for (let spark = 1; spark <= LOOK.sparkCount; spark += 1) {
			const along = spark / LOOK.sparkCount;
			const sway =
				Math.sin(spark * LOOK.sparkWave + progress * FULL_TURN * LOOK.sparkCount) *
				unit *
				LOOK.sparkJitter *
				along;
			meteor
				.circle(
					head.x - dir.x * tail * along + normal.x * sway,
					head.y - dir.y * tail * along + normal.y * sway,
					radius * (1 - along * HALF)
				)
				.fill({ color: colors.accent, alpha: (1 - along) * LOOK.haloAlpha * BOOST });
		}
		placeGlow(meteorHalo, head.x, head.y, radius * LOOK.haloReach, LOOK.haloGlow, colors.accent);
		placeGlow(
			meteorGlow,
			head.x,
			head.y,
			radius * LOOK.innerHaloReach,
			LOOK.innerHaloGlow,
			colors.text
		);
		meteor.circle(head.x, head.y, radius).fill({ color: colors.text, alpha: LOOK.coreAlpha });
	};

	const drawCrater = (time: number, since: number) => {
		crater.clear();
		const pulse = wave(time, TIME.pulsePeriod);
		const grown = easeOut(clamp01(since / TIME.craterGrow));
		const radius = craterRadius * (LOOK.targetStart + (1 - LOOK.targetStart) * grown);
		const tilt = PLACE.ground;
		const lit = since < 0 ? 0 : 1;
		if (since < 0) {
			const approach = clamp01(time / TIME.impact);
			const ring = unit * PLACE.approachReach * (1 - approach) * HALF + radius;
			crater.ellipse(ix, iy, ring, ring * tilt).stroke({
				width: unit * LOOK.rimWidth,
				color: colors.accent,
				alpha: LOOK.targetAlpha * approach
			});
		}
		placeGlow(
			craterHaze,
			ix,
			iy,
			radius * LOOK.hazeReach,
			LOOK.haze * lit * (1 + pulse),
			colors.accent,
			LOOK.hazeTilt
		);
		crater
			.ellipse(ix, iy, radius, radius * tilt)
			.fill({ color: colors.from, alpha: LOOK.craterShade * (LOOK.targetAlpha + lit) })
			.stroke({
				width: unit * LOOK.rimWidth,
				color: colors.accent,
				alpha: LOOK.rimAlpha * (LOOK.targetAlpha + lit * (1 + LOOK.glowSwing * pulse))
			})
			.ellipse(ix, iy, radius * LOOK.coreScale, radius * LOOK.coreScale * tilt)
			.fill({ color: colors.accent, alpha: LOOK.glowAlpha * lit * (1 + pulse) });
	};

	/** The fireball: a hot glow that swells to well over half the canvas height as the meteor lands, then dies down to the crater's glow. */
	const drawFire = (since: number) => {
		if (since < 0) return;
		const grown = easeOut(clamp01(since / TIME.fireGrow));
		const radius = unit * LOOK.fireRadius * (LOOK.fireStart + (1 - LOOK.fireStart) * grown);
		const x = ix;
		const y = iy - unit * LOOK.fireRise * grown;
		const fade = Math.exp(-since * TIME.burstDecay);
		placeGlow(fireOuter, x, y, radius, LOOK.fireAlpha * fade, colors.accent);
		placeGlow(
			fireCore,
			x,
			y,
			radius * LOOK.fireCore,
			LOOK.fireCoreAlpha * fade ** BOOST,
			colors.text
		);
	};

	const drawShock = (since: number) => {
		shock.clear();
		if (since < 0) return;
		for (let ring = 0; ring < LOOK.shockRings; ring += 1) {
			const progress = clamp01((since - ring * TIME.shockDelay) / TIME.shockDuration);
			if (progress <= 0 || progress >= 1) continue;
			const radius = shockReach * easeOut(progress);
			const fade = 1 - progress ** BOOST;
			shock
				.ellipse(ix, iy, radius, radius * PLACE.shockTilt)
				.fill({ color: ringColors[ring] ?? colors.accent, alpha: LOOK.shockFill * fade })
				.stroke({
					width: unit * LOOK.shockWidth * (1 - progress) + 1,
					color: ringColors[ring] ?? colors.accent,
					alpha: LOOK.shockAlpha * fade
				});
		}
	};

	const drawDebris = (since: number) => {
		debrisLayer.clear();
		if (since < 0) return;
		const piece = (index: number, spark: boolean) => {
			const item = debris[index];
			if (!item) return;
			const speed = item.speed * DEBRIS.speed * unit * (spark ? DEBRIS.sparkSpeed : 1);
			const life = spark ? DEBRIS.sparkLife : TIME.debrisLife;
			const age = since / life;
			if (age >= 1) return;
			const place = (moment: number) => ({
				x:
					ix +
					Math.cos(item.angle) * craterRadius * HALF +
					(Math.cos(item.angle) * speed * (1 - Math.exp(-DEBRIS.drag * moment))) / DEBRIS.drag,
				y:
					iy +
					Math.sin(item.angle) * speed * moment +
					HALF * DEBRIS.gravity * unit * moment * moment
			});
			const now = place(since);
			const before = place(Math.max(0, since - DEBRIS.streak));
			const fade = 1 - clamp01((age - DEBRIS.fadeFrom) / (1 - DEBRIS.fadeFrom));
			const color = spark ? colors.accent : kindColor[item.kind];
			const size = unit * DEBRIS.size * item.size * (spark ? DEBRIS.sparkSize : 1);
			debrisLayer
				.moveTo(before.x, before.y)
				.lineTo(now.x, now.y)
				.stroke({ width: size, color, alpha: DEBRIS.streakAlpha * fade, cap: 'round' })
				.circle(now.x, now.y, size)
				.fill({ color, alpha: fade });
		};
		debris.forEach((_, index) => {
			piece(index, false);
			if (index % DEBRIS.sparkEvery === 0) piece(index, true);
		});
	};

	return {
		container: scene.container,
		update(time) {
			const since = time - TIME.impact;
			backdrop.update(time);
			drawCrater(time, since);
			drawFire(since);
			drawShock(since);
			drawDebris(since);
			drawFigures(time, since);
			flashWhite.alpha = since < 0 ? 0 : LOOK.flashWhite * Math.exp(-since * TIME.flashDecay);
			flashWarm.alpha = since < 0 ? 0 : LOOK.flashWarm * Math.exp(-since * TIME.flashWarmDecay);
			const inFlight = since < 0;
			meteor.visible = inFlight;
			meteorHalo.visible = inFlight;
			meteorGlow.visible = inFlight;
			if (inFlight) drawMeteor(clamp01(time / TIME.impact) ** TIME.flightPower);
			const shake = since >= 0 && since < TIME.shake ? (1 - since / TIME.shake) ** BOOST : 0;
			const shakeX = Math.sin(since * SHAKE.frequency) * SHAKE.amplitude * unit * shake;
			const shakeY = Math.cos(since * SHAKE.frequency * HALF) * SHAKE.amplitude * unit * shake;
			world.position.set(shakeX, shakeY);
			backdrop.container.position.set(shakeX * SHAKE.backdrop, shakeY * SHAKE.backdrop);
		}
	};
}
