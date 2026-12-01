import { Color, FillGradient } from 'pixi.js';

const CENTER = { x: 0.5, y: 0.5 };
const RADIUS = 0.5;

/**
 * A radial gradient of one color whose opacity follows `stops` (offset 0 is the middle, 1 the edge of the shape).
 * Fading to the same color at alpha 0 keeps the edge from turning gray; built once, it fills any number of shapes.
 */
export function radialFill(
	color: number,
	stops: ReadonlyArray<readonly [offset: number, alpha: number]>
): FillGradient {
	return new FillGradient({
		type: 'radial',
		center: CENTER,
		innerRadius: 0,
		outerCenter: CENTER,
		outerRadius: RADIUS,
		colorStops: stops.map(([offset, alpha]) => ({
			offset,
			color: new Color(color).setAlpha(alpha).toRgbaString()
		}))
	});
}
