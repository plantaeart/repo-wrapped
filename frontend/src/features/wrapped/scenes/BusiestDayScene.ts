import { Graphics } from 'pixi.js';
import { buildMonthGrid } from '@/features/wrapped/scenes/buildMonthGrid';
import { igniteLevel } from '@/features/wrapped/scenes/igniteLevel';
import { mixColors } from '@/features/wrapped/scenes/mixColors';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
import { SHOCK_PERIOD, shockwaveAt } from '@/features/wrapped/scenes/shockwaveAt';
import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';
import { SCENE_WEIGHT_NORMAL, sceneText } from '@/features/wrapped/stage/sceneText';
import type { components } from '@/shared/api/schema';
import { formatMonthYear, narrowWeekdays } from '@/shared/format/monthLabels';
import { seededRandom } from '@/shared/ui/seededRandom';

const GRID_SEED = 1200;
const COLUMNS = 7;
const GRID_ROWS = 6;
// The title and the weekday header take two extra rows above the day rows.
const HEADER_ROWS = 2;
const AREA_LEFT = 0.34;
const AREA_RIGHT = 0.97;
const AREA_TOP = 0.04;
const AREA_BOTTOM = 0.8;
const GAP_SHARE = 0.14;
const CORNER_SHARE = 0.22;
const WAVE_COLUMN = 0.07;
const WAVE_ROW = 0.05;
const POP_TIME = 0.55;
const IGNITE_SWELL = 0.3;
const SHOCK_WIDTH = 1.6;
const SHOCK_LIFT = 0.55;
const SQUARE = 2;
// Every repeating motion divides the shockwave period, so the whole scene loops without a pop.
const SHIMMER_SPEED = (Math.PI + Math.PI) / SHOCK_PERIOD;
const SHIMMER = 0.08;
const BASE_HEAT = 0.12;
const BASE_ALPHA = 0.22;
const GAIN_ALPHA = 0.7;
const RING_WIDTH = 3;
const RING_ALPHA = 0.8;
const GLOW_LAYERS = 14;
const GLOW_ALPHA = 0.03;
const GLOW_SIZE = 4;
const BREATHS_PER_LOOP = 2;
const BREATH_PERIOD = SHOCK_PERIOD / BREATHS_PER_LOOP;
const BREATH_DEPTH = 0.12;
const FULL_TURN = Math.PI + Math.PI;
const CUBIC = 3;
const WHITE = 0xffffff;
const HALF = 0.5;
const TITLE_SIZE = 0.5;
const WEEKDAY_SIZE = 0.3;
const DAY_SIZE = 0.38;
const WEEKDAY_ALPHA = 0.7;
const TITLE_APPEAR = 0.2;
const TITLE_FADE = 0.6;

const easeOut = (value: number): number => 1 - (1 - Math.min(1, Math.max(0, value))) ** CUBIC;

/** The scene of the BusiestDay slide: the real month calendar, its busiest date igniting and sending out shockwaves. */
export function createBusiestDayScene(
	context: SceneContext,
	data: components['schemas']['BusiestDayData']
): Scene {
	const { width, height, colors } = context;
	const scene = plainScene(context);
	const grid = buildMonthGrid(data.date);
	const { cells } = grid;
	const random = seededRandom(GRID_SEED);
	const phases = cells.map(() => random() * FULL_TURN);
	const busiest = cells.find((cell) => cell.selected) ?? cells[0];
	const areaWidth = width * (AREA_RIGHT - AREA_LEFT);
	const areaHeight = height * (AREA_BOTTOM - AREA_TOP);
	const pitch = Math.min(areaWidth / COLUMNS, areaHeight / (GRID_ROWS + HEADER_ROWS));
	const left = width * AREA_LEFT + (areaWidth - pitch * COLUMNS) * HALF;
	const top = height * AREA_TOP + (areaHeight - pitch * (GRID_ROWS + HEADER_ROWS)) * HALF;
	const center = (column: number, row: number) => ({
		x: left + (column + HALF) * pitch,
		y: top + (row + HEADER_ROWS + HALF) * pitch
	});
	const origin = busiest ? center(busiest.column, busiest.row) : { x: left, y: top };
	const size = pitch * (1 - GAP_SHARE);
	const art = new Graphics();
	const title = sceneText(formatMonthYear(grid.year, grid.monthIndex), {
		size: pitch * TITLE_SIZE,
		color: colors.text
	});
	title.position.set(left + pitch * COLUMNS * HALF, top + pitch * HALF);
	const weekdays = narrowWeekdays().map((letter, column) => {
		const label = sceneText(letter, {
			size: pitch * WEEKDAY_SIZE,
			color: colors.muted,
			weight: SCENE_WEIGHT_NORMAL
		});
		label.position.set(left + (column + HALF) * pitch, top + pitch * (1 + HALF));
		return label;
	});
	const labels = cells.map((cell) => {
		const label = sceneText(String(cell.day), {
			size: pitch * DAY_SIZE,
			color: cell.selected ? WHITE : colors.text
		});
		const p = center(cell.column, cell.row);
		label.position.set(p.x, p.y);
		return label;
	});
	scene.container.addChild(art, title, ...weekdays, ...labels);

	const draw = (time: number) => {
		art.clear();
		const headerFade = Math.min(1, Math.max(0, (time - TITLE_APPEAR) / TITLE_FADE));
		title.alpha = headerFade;
		weekdays.forEach((label) => {
			label.alpha = headerFade * WEEKDAY_ALPHA;
		});
		const { radius, opacity } = shockwaveAt(time);
		const lit = igniteLevel(time);
		cells.forEach((cell, index) => {
			const label = labels[index];
			if (!label) return;
			const appear = easeOut((time - cell.column * WAVE_COLUMN - cell.row * WAVE_ROW) / POP_TIME);
			const distance = busiest
				? Math.hypot(cell.column - busiest.column, cell.row - busiest.row)
				: 0;
			const pulse = Math.exp(-(((distance - radius) / SHOCK_WIDTH) ** SQUARE)) * opacity;
			const ignite = cell.selected ? lit : 0;
			// Every other day is neutral: the data only knows the busiest date.
			const heat = Math.min(1, BASE_HEAT + pulse * SHOCK_LIFT);
			const shimmer = Math.sin(time * SHIMMER_SPEED + (phases[index] ?? 0)) * SHIMMER;
			const alpha = Math.min(1, BASE_ALPHA + GAIN_ALPHA * heat + shimmer * heat);
			const color = mixColors(mixColors(colors.muted, colors.accent, heat), colors.text, ignite);
			const swell = appear * (1 + IGNITE_SWELL * ignite);
			const edge = size * swell;
			const p = center(cell.column, cell.row);
			art
				.roundRect(p.x - edge * HALF, p.y - edge * HALF, edge, edge, edge * CORNER_SHARE)
				.fill({ color, alpha: alpha + (1 - alpha) * ignite });
			label.scale.set(swell);
			label.alpha = appear;
			if (cell.selected) label.tint = mixColors(colors.text, colors.to, ignite);
		});
		drawBeacon(time, radius, opacity, lit);
	};

	const drawBeacon = (time: number, radius: number, opacity: number, lit: number) => {
		const breath = 1 + BREATH_DEPTH * Math.sin((FULL_TURN * time) / BREATH_PERIOD);
		for (let i = 1; i <= GLOW_LAYERS; i += 1) {
			art.circle(origin.x, origin.y, pitch * GLOW_SIZE * breath * (i / GLOW_LAYERS)).fill({
				color: colors.accent,
				alpha: GLOW_ALPHA * lit
			});
		}
		if (opacity > 0) {
			art.circle(origin.x, origin.y, radius * pitch).stroke({
				width: RING_WIDTH,
				color: colors.accent,
				alpha: RING_ALPHA * opacity
			});
		}
	};

	draw(0);
	return { container: scene.container, update: draw };
}
