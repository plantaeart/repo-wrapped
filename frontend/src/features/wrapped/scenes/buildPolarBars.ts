import type { PolarBar } from '@/features/wrapped/scenes/polarBar';

const HALF_TURN = Math.PI;
const FULL_TURN = HALF_TURN + HALF_TURN;

/**
 * One bar per hour at equal angular steps, hour 0 at the top; the busiest hour gets `maxLength` and the
 * others a proportional share of it. A day without commits gives zero lengths.
 */
export function buildPolarBars(
	hours: readonly number[],
	peakHour: number,
	innerRadius: number,
	maxLength: number
): PolarBar[] {
	const busiest = Math.max(0, ...hours);
	return hours.map((count, hour) => ({
		hour,
		angle: (hour / hours.length) * FULL_TURN,
		inner: innerRadius,
		length: busiest > 0 ? (count / busiest) * maxLength : 0,
		peak: hour === peakHour
	}));
}
