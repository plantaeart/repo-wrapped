import { Graphics } from 'pixi.js';
import { buildMonthGrid } from '@/features/wrapped/scenes/buildMonthGrid';
import { mixColors } from '@/features/wrapped/scenes/mixColors';
import { overshoot } from '@/features/wrapped/scenes/overshoot';
import { plainScene } from '@/features/wrapped/scenes/plainScene';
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
const IGNITE_AT = 1.5;
const IGNITE_TIME = 0.5;
const IGNITE_SWELL = 0.3;
const SHOCK_START = 2.2;
const SHOCK_PERIOD = 4.5;
const SHOCK_SPEED = 5;
const SHOCK_WIDTH = 1.6;
const SHOCK_LIFT = 0.55;
const SHOCK_REACH = 20;
const SQUARE = 2;
const SHIMMER_SPEED = 1.3;
const SHIMMER = 0.08;
const BASE_HEAT = 0.12;
const BASE_ALPHA = 0.22;
const GAIN_ALPHA = 0.7;
const RING_WIDTH = 3;
const RING_ALPHA = 0.8;
const GLOW_LAYERS = 5;
const GLOW_ALPHA = 0.08;
const GLOW_SIZE = 4;
const FULL_TURN = Math.PI + Math.PI;
const HALF = 0.5;
const TITLE_SIZE = 0.5;
const WEEKDAY_SIZE = 0.3;
const DAY_SIZE = 0.38;
const WEEKDAY_ALPHA = 0.7;
const TITLE_APPEAR = 0.2;
const TITLE_FADE = 0.6;
const MIN_APPEAR = 0.05;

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
			color: cell.selected ? colors.to : colors.text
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
		const shock = time - SHOCK_START;
		const radius = shock >= 0 ? (shock % SHOCK_PERIOD) * SHOCK_SPEED : -1;
		const fade = radius >= 0 ? Math.max(0, 1 - radius / SHOCK_REACH) : 0;
		cells.forEach((cell, index) => {
			const label = labels[index];
			const appear = overshoot((time - cell.column * WAVE_COLUMN - cell.row * WAVE_ROW) / POP_TIME);
			if (!label || appear <= MIN_APPEAR) {
				label?.scale.set(0);
				return;
			}
			const distance = busiest
				? Math.hypot(cell.column - busiest.column, cell.row - busiest.row)
				: 0;
			const pulse =
				radius >= 0 ? Math.exp(-(((distance - radius) / SHOCK_WIDTH) ** SQUARE)) * fade : 0;
			const ignite = cell.selected ? Math.min(1, Math.max(0, (time - IGNITE_AT) / IGNITE_TIME)) : 0;
			// Every other day is neutral: the data only knows the busiest date.
			const heat = Math.min(1, BASE_HEAT + pulse * SHOCK_LIFT);
			const shimmer = Math.sin(time * SHIMMER_SPEED + (phases[index] ?? 0)) * SHIMMER;
			const color = cell.selected
				? mixColors(colors.accent, colors.text, ignite)
				: mixColors(colors.muted, colors.accent, heat);
			const alpha = Math.min(1, BASE_ALPHA + GAIN_ALPHA * heat + shimmer * heat);
			const swell = appear * (1 + IGNITE_SWELL * ignite);
			const edge = size * swell;
			const p = center(cell.column, cell.row);
			art
				.roundRect(p.x - edge * HALF, p.y - edge * HALF, edge, edge, edge * CORNER_SHARE)
				.fill({ color, alpha: cell.selected ? 1 : alpha });
			label.scale.set(swell);
			label.alpha = Math.min(1, appear);
		});
		drawBeacon(time, radius, fade);
	};

	const drawBeacon = (time: number, radius: number, fade: number) => {
		const ignite = Math.min(1, Math.max(0, (time - IGNITE_AT) / IGNITE_TIME));
		for (let i = 1; i <= GLOW_LAYERS; i += 1) {
			art.circle(origin.x, origin.y, pitch * GLOW_SIZE * (i / GLOW_LAYERS)).fill({
				color: colors.accent,
				alpha: GLOW_ALPHA * ignite
			});
		}
		if (radius >= 0) {
			art.circle(origin.x, origin.y, radius * pitch).stroke({
				width: RING_WIDTH,
				color: colors.accent,
				alpha: RING_ALPHA * fade
			});
		}
	};

	draw(0);
	return { container: scene.container, update: draw };
}
