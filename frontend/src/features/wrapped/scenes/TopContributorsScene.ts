import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import { buildPodium } from '@/features/wrapped/scenes/buildPodium';
import { mixColors } from '@/features/wrapped/scenes/mixColors';
import type { PodiumColumn } from '@/features/wrapped/scenes/PodiumColumn';
import { initialsOf } from '@/features/wrapped/scenes/initialsOf';
import { readableInk } from '@/features/wrapped/scenes/readableInk';
import { shortenName } from '@/features/wrapped/scenes/shortenName';
import { overshoot } from '@/features/wrapped/scenes/overshoot';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import { loadAvatarTexture } from '@/features/wrapped/stage/loadAvatarTexture';
import type { Camera } from '@/features/wrapped/stage/camera';
import type { Point3 } from '@/features/wrapped/stage/point3';
import { project3d } from '@/features/wrapped/stage/project3d';
import type { Projected } from '@/features/wrapped/stage/projected';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneColors } from '@/features/wrapped/stage/sceneColors';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';
import { SCENE_WEIGHT_NORMAL, sceneText } from '@/features/wrapped/stage/sceneText';
import type { components } from '@/shared/api/schema';
import { formatNumber } from '@/shared/format/formatNumber';
import { seededRandom } from '@/shared/ui/seededRandom';

const GLINT_SEED = 1190;
const GLINT_COUNT = 16;
const CENTER_X = 0.64;
const CENTER_Y = 0.62;
const UNIT_OF_WIDTH = 0.46;
const UNIT_OF_HEIGHT = 0.67;
const PITCH = -0.42;
const YAW_SWING = 0.16;
const YAW_SPEED = 0.35;
const DISTANCE = 0.7;
const FOCAL = 2.4;
const HALF_WIDTH = 0.14;
const SPACING = 0.36;
const MIN_HEIGHT = 0.28;
const HEIGHT_RANGE = 0.45;
const RISE_START = 0.15;
const RISE_STAGGER = 0.2;
const RISE_TIME = 1.1;
const BREATH_SPEED = 1.6;
const BREATH = 0.012;
const GRID_REACH = 1.8;
const GRID_SPAN = GRID_REACH + GRID_REACH;
const GRID_STEP = 0.3;
const GRID_DRIFT = 0.04;
const GRID_ALPHA = 0.3;
const TOP_LIGHT = 0.45;
const SIDE_DARK = 0.45;
const FRONT_DARK = 0.12;
const HALO_RADIUS = 0.5;
const HALO_LAYERS = 6;
const HALO_ALPHA = 0.05;
const GLINT_CYCLE = 3.2;
const GLINT_RISE = 0.4;
const GLINT_SPREAD = 0.3;
const GLINT_SIZE = 0.018;
const GLINT_ALPHA = 0.9;
const STROKE = 1.5;
const HALF = 0.5;
const SIGNED_SPAN = 2;
const COMMITS_WORD = 'commits';
const COMMIT_WORD = 'commit';
const MAX_NAME_CHARS = 11;
const LABEL_DELAY = 0.8;
const LABEL_FADE = 0.5;
const AVATAR_RADIUS = 0.1;
const AVATAR_GAP = 1.15;
const RING_WIDTH = 0.14;
const DISC_DARK = 0.2;
const INITIALS_SIZE = 0.9;
const NUMERAL_SIZE = 0.15;
const NAME_SIZE = 0.05;
const COMMITS_SIZE = 0.04;
const NUMERAL_DROP = 0.09;
const NAME_DROP = 0.19;
const COMMITS_DROP = 0.24;
const FACE_FILL = 0.92;
const CROWN_LIFT = 1.25;
const CROWN_SIZE = 0.55;
const CROWN_BOB = 0.05;
const CROWN_SPEED = 2.2;
const CROWN_EDGE = 1.1;
const CROWN_NOTCH_X = 0.5;
const CROWN_NOTCH = 0.45;
const CROWN_PEAK = 1.5;
const CROWN_POINTS: readonly (readonly [number, number])[] = [
	[-1, 0],
	[-1, -CROWN_EDGE],
	[-CROWN_NOTCH_X, -CROWN_NOTCH],
	[0, -CROWN_PEAK],
	[CROWN_NOTCH_X, -CROWN_NOTCH],
	[1, -CROWN_EDGE],
	[1, 0]
];
const CROWN_GEM = 0.18;

/** The scene of the TopContributors slide: a podium seen through a slowly orbiting camera. */
export function createTopContributorsScene(
	context: SceneContext,
	data: components['schemas']['TopContributorsData'],
	avatarOf: (login: string) => string
): Scene {
	const { width, height, colors } = context;
	const scene = plainScene(context);
	const unit = Math.min(width * UNIT_OF_WIDTH, height * UNIT_OF_HEIGHT);
	const columns = buildPodium(data.top);
	const random = seededRandom(GLINT_SEED);
	const glints = Array.from({ length: GLINT_COUNT }, () => ({
		phase: random(),
		offset: (random() - HALF) * SIGNED_SPAN,
		depth: (random() - HALF) * SIGNED_SPAN
	}));
	const rankColors = [colors.accent, colors.ice, colors.accent2];
	const art = new Graphics();
	art.position.set(width * CENTER_X, height * CENTER_Y);
	const labels = new Container();
	labels.position.set(width * CENTER_X, height * CENTER_Y);
	scene.container.addChild(art, labels);
	const faceWidth = HALF_WIDTH * SIGNED_SPAN * unit * FACE_FILL;
	const marks = new Map(
		columns.map((column) => {
			const color = rankColors[Math.min(column.rank, rankColors.length) - 1] ?? colors.accent;
			const mark = createMarks(column, color, unit, faceWidth, colors, avatarOf);
			labels.addChild(mark.avatar, mark.numeral, mark.name, mark.commits);
			return [column.rank, mark] as const;
		})
	);

	const draw = (time: number) => {
		const camera: Camera = {
			yaw: Math.sin(time * YAW_SPEED) * YAW_SWING,
			pitch: PITCH,
			distance: DISTANCE * unit,
			focal: FOCAL * unit
		};
		const at = (x: number, y: number, z: number) =>
			project3d({ x: x * unit, y: y * unit, z: z * unit } satisfies Point3, camera);
		const poly = (points: readonly Point3[]) =>
			points.flatMap((p) => {
				const projected = at(p.x, p.y, p.z);
				return [projected.x, projected.y];
			});
		art.clear();
		drawFloor(art, time, at, colors.ice);

		const ordered = [...columns].sort(
			(a, b) => depthOf(b.slot, camera.yaw) - depthOf(a.slot, camera.yaw)
		);
		for (const column of ordered) {
			const progress = overshoot(
				(time - RISE_START - (column.rank - 1) * RISE_STAGGER) / RISE_TIME
			);
			const breath = 1 + Math.sin(time * BREATH_SPEED + column.rank) * BREATH;
			const top = -(MIN_HEIGHT + HEIGHT_RANGE * column.height) * progress * breath;
			const base = rankColors[Math.min(column.rank, rankColors.length) - 1] ?? colors.accent;
			const x = column.slot * SPACING;
			const [left, right] = [x - HALF_WIDTH, x + HALF_WIDTH];
			const [back, front] = [-HALF_WIDTH, HALF_WIDTH];
			art
				.poly(
					poly([
						{ x: left, y: top, z: front },
						{ x: right, y: top, z: front },
						{ x: right, y: 0, z: front },
						{ x: left, y: 0, z: front }
					])
				)
				.fill(mixColors(base, colors.from, FRONT_DARK));
			const sideX = camera.yaw > 0 ? right : left;
			art
				.poly(
					poly([
						{ x: sideX, y: top, z: back },
						{ x: sideX, y: top, z: front },
						{ x: sideX, y: 0, z: front },
						{ x: sideX, y: 0, z: back }
					])
				)
				.fill(mixColors(base, colors.from, SIDE_DARK));
			art
				.poly(
					poly([
						{ x: left, y: top, z: back },
						{ x: right, y: top, z: back },
						{ x: right, y: top, z: front },
						{ x: left, y: top, z: front }
					])
				)
				.fill(mixColors(base, colors.text, TOP_LIGHT));
			if (column.rank === 1) {
				drawGlints(art, time, at, unit, top, glints, progress, colors.accent);
			}
			const mark = marks.get(column.rank);
			if (mark) {
				const fade = Math.min(
					1,
					Math.max(
						0,
						(time - RISE_START - (column.rank - 1) * RISE_STAGGER - RISE_TIME * LABEL_DELAY) /
							LABEL_FADE
					)
				);
				const place = (item: Text | Container, y: number, fit = 1) => {
					const p = at(x, y, front);
					item.position.set(p.x, p.y);
					item.scale.set(p.scale * fit);
					item.alpha = fade;
				};
				place(mark.numeral, top + NUMERAL_DROP);
				place(mark.name, top + NAME_DROP, mark.nameFit);
				place(mark.commits, top + COMMITS_DROP, mark.commitsFit);
				const stand = at(x, top, 0);
				const lift = AVATAR_RADIUS * unit * AVATAR_GAP * stand.scale;
				mark.avatar.position.set(stand.x, stand.y - lift);
				mark.avatar.scale.set(stand.scale);
				mark.avatar.alpha = fade;
				if (column.rank === 1) {
					const bob = Math.sin(time * CROWN_SPEED) * CROWN_BOB;
					const crownY = stand.y - lift * (1 + CROWN_LIFT * (1 + bob));
					drawCrown(
						art,
						stand.x,
						crownY,
						AVATAR_RADIUS * unit * CROWN_SIZE * stand.scale,
						colors,
						fade
					);
				}
			}
		}
	};

	draw(0);
	return { container: scene.container, update: draw };
}

function depthOf(slot: number, yaw: number): number {
	return -slot * SPACING * Math.sin(yaw);
}

function drawFloor(
	art: Graphics,
	time: number,
	at: (x: number, y: number, z: number) => Projected,
	color: number
): void {
	const drift = (time * GRID_DRIFT) % GRID_STEP;
	const lines = Math.floor(GRID_SPAN / GRID_STEP);
	for (let i = 0; i <= lines; i += 1) {
		const z = -GRID_REACH + i * GRID_STEP + drift - GRID_STEP;
		const x = -GRID_REACH + i * GRID_STEP;
		const fade = (1 - Math.abs(z) / GRID_REACH) * GRID_ALPHA;
		const a = at(-GRID_REACH, 0, z);
		const b = at(GRID_REACH, 0, z);
		art
			.moveTo(a.x, a.y)
			.lineTo(b.x, b.y)
			.stroke({ width: STROKE, color, alpha: Math.max(0, fade) });
		const c = at(x, 0, -GRID_REACH);
		const d = at(x, 0, GRID_REACH);
		art
			.moveTo(c.x, c.y)
			.lineTo(d.x, d.y)
			.stroke({ width: STROKE, color, alpha: GRID_ALPHA * HALF });
	}
}

function drawGlints(
	art: Graphics,
	time: number,
	at: (x: number, y: number, z: number) => Projected,
	unit: number,
	top: number,
	glints: readonly { phase: number; offset: number; depth: number }[],
	progress: number,
	color: number
): void {
	const apex = at(0, top, 0);
	for (let i = 1; i <= HALO_LAYERS; i += 1) {
		const radius = HALO_RADIUS * unit * apex.scale * (i / HALO_LAYERS);
		art.circle(apex.x, apex.y, radius).fill({ color, alpha: HALO_ALPHA * Math.min(1, progress) });
	}
	for (const glint of glints) {
		const cycle = (time / GLINT_CYCLE + glint.phase) % 1;
		const p = at(glint.offset * GLINT_SPREAD, top - cycle * GLINT_RISE, glint.depth * GLINT_SPREAD);
		const alpha = Math.sin(cycle * Math.PI) * GLINT_ALPHA * Math.min(1, progress);
		art.circle(p.x, p.y, GLINT_SIZE * unit * p.scale * (1 - cycle * HALF)).fill({ color, alpha });
	}
}

type Marks = {
	avatar: Container;
	numeral: Text;
	name: Text;
	commits: Text;
	nameFit: number;
	commitsFit: number;
};

/** The labels of one column, built once: a round avatar (initials until the picture loads), rank numeral, name and commit count. */
function createMarks(
	column: PodiumColumn,
	color: number,
	unit: number,
	faceWidth: number,
	colors: SceneColors,
	avatarOf: (login: string) => string
): Marks {
	const radius = AVATAR_RADIUS * unit;
	const discColor = mixColors(color, colors.from, DISC_DARK);
	const backdrop = new Graphics().circle(0, 0, radius).fill(discColor);
	const disc = new Graphics().circle(0, 0, radius).fill(color);
	const initials = sceneText(initialsOf(column.name), {
		size: radius * INITIALS_SIZE,
		color: readableInk(discColor, colors.text, colors.from)
	});
	const picture = new Sprite();
	picture.anchor.set(HALF);
	picture.visible = false;
	picture.mask = disc;
	const ring = new Graphics().circle(0, 0, radius).stroke({ width: radius * RING_WIDTH, color });
	const avatar = new Container();
	avatar.addChild(backdrop, initials, disc, picture, ring);
	if (column.login) {
		void loadAvatarTexture(avatarOf(column.login)).then((texture) => {
			if (!texture || picture.destroyed) return;
			picture.texture = texture;
			picture.width = radius * SIGNED_SPAN;
			picture.height = radius * SIGNED_SPAN;
			picture.visible = true;
			initials.visible = false;
		});
	}
	const ink = readableInk(mixColors(color, colors.from, FRONT_DARK), colors.text, colors.from);
	const numeral = sceneText(String(column.rank), { size: NUMERAL_SIZE * unit, color: ink });
	const name = sceneText(shortenName(column.name, MAX_NAME_CHARS), {
		size: NAME_SIZE * unit,
		color: ink
	});
	const word = column.commits === 1 ? COMMIT_WORD : COMMITS_WORD;
	const commits = sceneText(`${formatNumber(column.commits)} ${word}`, {
		size: COMMITS_SIZE * unit,
		color: ink,
		weight: SCENE_WEIGHT_NORMAL
	});
	return {
		avatar,
		numeral,
		name,
		commits,
		nameFit: Math.min(1, faceWidth / name.width),
		commitsFit: Math.min(1, faceWidth / commits.width)
	};
}

function drawCrown(
	art: Graphics,
	x: number,
	y: number,
	size: number,
	colors: SceneColors,
	alpha: number
): void {
	art
		.poly(CROWN_POINTS.flatMap(([px, py]) => [x + px * size, y + py * size]))
		.fill({ color: colors.accent, alpha });
	art.circle(x, y - size * HALF, size * CROWN_GEM).fill({ color: colors.text, alpha });
}
