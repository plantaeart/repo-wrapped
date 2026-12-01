import type { ClockNumeral } from '@/features/wrapped/scenes/clockNumeral';

const HOURS = 24;
const HOURS_PER_QUARTER = 6;
const HALF_TURN = Math.PI;
const FULL_TURN = HALF_TURN + HALF_TURN;

/** One numeral per hour at the angles of the bars (hour 0 at the top, clockwise); the quarter hours are major. */
export function buildClockNumerals(peakHour: number): ClockNumeral[] {
	return Array.from({ length: HOURS }, (_, hour) => ({
		hour,
		angle: (hour / HOURS) * FULL_TURN,
		major: hour % HOURS_PER_QUARTER === 0,
		peak: hour === peakHour
	}));
}
