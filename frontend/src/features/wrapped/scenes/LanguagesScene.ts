import { Color, FillGradient, Graphics } from 'pixi.js';
import { createGooFilter } from '@/features/wrapped/scenes/gooFilter';
import { buildMetaballs } from '@/features/wrapped/scenes/buildMetaballs';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';
import type { components } from '@/shared/api/schema';
import { OTHER_LANGUAGE_NAME } from '@/shared/constants/slides';

const UNIT = 100;
const HALF = 0.5;
// The edge of a blob is where its soft alpha crosses the threshold: half way out.
const EDGE = 1 / HALF;
const INFLATE = 1.3;
const STAGGER = 0.22;
const SEED_SCALE = 0.1;
const DOUBLE = 2;
const ELASTIC_THIRDS = 3;
const ELASTIC_PERIOD = (Math.PI * DOUBLE) / ELASTIC_THIRDS;
const ELASTIC_DECAY = 10;
const ELASTIC_PHASE = 0.75;
const WOBBLE = 0.04;
const WOBBLE_SPEED = 0.9;
const ORBIT_SPEED = 0.16;
const ORBIT_SLOWDOWN = 0.25;
const SWAY = 0.015;
const SWAY_SPEED = 0.35;
const SEPARATION = 0.55;
const GLOW_SIZE = 1.9;
const GLOW_ALPHA = 0.22;
const SHINE_SIZE = 0.55;
const SHINE_ALPHA = 0.22;
const SHINE_X = -0.3;
const SHINE_Y = -0.35;
const RING_ALPHA = 0.14;
const RING_COUNT = 2;
const RING_GAP = 0.45;
const DOT_COUNT = 7;
const DOT_RADIUS = 2.5;
const DOT_ALPHA = 0.5;
const DOT_SPEED = 0.12;
const FULL_TURN = Math.PI * DOUBLE;

const clamp01 = (value: number): number => Math.min(Math.max(value, 0), 1);

const elastic = (progress: number): number =>
	progress <= 0
		? 0
		: progress >= 1
			? 1
			: DOUBLE ** (-ELASTIC_DECAY * progress) *
					Math.sin((progress * ELASTIC_DECAY - ELASTIC_PHASE) * ELASTIC_PERIOD) +
				1;

/** Opaque in the middle, transparent at the edge: summed, overlapping blobs reach the threshold between them and fuse. */
const softDisc = (color: number, innerAlpha: number): Graphics => {
	const gradient = new FillGradient({
		type: 'radial',
		center: { x: HALF, y: HALF },
		innerRadius: 0,
		outerCenter: { x: HALF, y: HALF },
		outerRadius: HALF,
		colorStops: [
			{ offset: 0, color: new Color(color).setAlpha(innerAlpha).toRgbaString() },
			{ offset: 1, color: new Color(color).setAlpha(0).toRgbaString() }
		]
	});
	return new Graphics().circle(0, 0, UNIT).fill(gradient);
};

/** The scene of the Languages slide: one drop per language that inflates with an elastic overshoot and fuses with its neighbours. */
export function createLanguagesScene(
	context: SceneContext,
	data: components['schemas']['LanguagesData']
): Scene {
	const { width, height, colors } = context;
	const scene = plainScene(context);
	const blobs = buildMetaballs(data.languages, width, height);
	const area = blobs.reduce((sum, blob) => sum + blob.radius * blob.radius, 0) || 1;
	const center = {
		x: blobs.reduce((sum, blob) => sum + blob.x * blob.radius * blob.radius, 0) / area,
		y: blobs.reduce((sum, blob) => sum + blob.y * blob.radius * blob.radius, 0) / area
	};
	const reach = Math.max(
		...blobs.map((blob) => Math.hypot(blob.x - center.x, blob.y - center.y) + blob.radius),
		1
	);

	const guides = new Graphics();
	const glows = new Graphics();
	const goo = new Graphics();
	const shines = new Graphics();
	scene.container.addChild(guides, glows, goo, shines);
	goo.filters = [createGooFilter()];
	const entries = blobs.map((blob, index) => {
		const language = data.languages[index];
		const color =
			language?.name === OTHER_LANGUAGE_NAME
				? colors.other
				: (colors.languages[index % colors.languages.length] ?? colors.other);
		const body = softDisc(color, 1);
		const glow = softDisc(color, GLOW_ALPHA);
		const shine = softDisc(colors.text, SHINE_ALPHA);
		goo.addChild(body);
		glows.addChild(glow);
		shines.addChild(shine);
		return {
			blob,
			body,
			glow,
			shine,
			index,
			offset: { x: blob.x - center.x, y: blob.y - center.y },
			speed: ORBIT_SPEED / (1 + index * ORBIT_SLOWDOWN)
		};
	});

	scene.update = (time) => {
		guides.clear();
		for (let ring = 1; ring <= RING_COUNT; ring += 1) {
			guides
				.circle(center.x, center.y, reach * (1 + ring * RING_GAP))
				.stroke({ width: 1, color: colors.text, alpha: RING_ALPHA / ring });
		}
		for (let dot = 0; dot < DOT_COUNT; dot += 1) {
			const angle = time * DOT_SPEED + (dot * FULL_TURN) / DOT_COUNT;
			const orbit = reach * (1 + (1 + (dot % RING_COUNT)) * RING_GAP);
			guides
				.circle(center.x + Math.cos(angle) * orbit, center.y + Math.sin(angle) * orbit, DOT_RADIUS)
				.fill({ color: colors.text, alpha: DOT_ALPHA });
		}
		const swayX = Math.cos(time * SWAY_SPEED) * SWAY * width;
		const swayY = Math.sin(time * SWAY_SPEED * HALF) * SWAY * height;
		const placed = entries.map(({ blob, index, offset, speed }) => {
			const grown =
				SEED_SCALE + (1 - SEED_SCALE) * elastic(clamp01((time - index * STAGGER) / INFLATE));
			const wobble = 1 + WOBBLE * Math.sin(time * WOBBLE_SPEED + index * blob.radius);
			const turn = time * speed;
			const cos = Math.cos(turn);
			const sin = Math.sin(turn);
			return {
				radius: blob.radius * grown * wobble,
				x: center.x + swayX + offset.x * cos - offset.y * sin,
				y: center.y + swayY + offset.x * sin + offset.y * cos
			};
		});
		for (const [a, first] of placed.entries()) {
			for (const second of placed.slice(a + 1)) {
				const dx = second.x - first.x;
				const dy = second.y - first.y;
				const gap = Math.hypot(dx, dy) || 1;
				const push = ((first.radius + second.radius) * SEPARATION - gap) * HALF;
				if (push <= 0) continue;
				first.x -= (dx / gap) * push * HALF;
				first.y -= (dy / gap) * push * HALF;
				second.x += (dx / gap) * push * HALF;
				second.y += (dy / gap) * push * HALF;
			}
		}
		for (const [slot, { body, glow, shine }] of entries.entries()) {
			const place = placed[slot];
			if (!place) continue;
			const scale = place.radius / UNIT;
			body.position.set(place.x, place.y);
			body.scale.set(scale * EDGE);
			glow.position.set(place.x, place.y);
			glow.scale.set(scale * GLOW_SIZE);
			shine.position.set(place.x + SHINE_X * place.radius, place.y + SHINE_Y * place.radius);
			shine.scale.set(scale * SHINE_SIZE);
		}
	};
	scene.update(0);
	return scene;
}
