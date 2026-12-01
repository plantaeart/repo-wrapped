import { describe, expect, it } from 'vitest';
import { SHOCK_PERIOD, SHOCK_START, shockwaveAt } from '@/features/wrapped/scenes/shockwaveAt';

const STEP = 0.01;
const MAX_JUMP = 0.05;

describe('shockwaveAt', () => {
	it('T-RW-WEB-145 is invisible at both ends of every period, visible between and never jumps', () => {
		expect(shockwaveAt(0).opacity).toBe(0);
		for (const start of [SHOCK_START, SHOCK_START + SHOCK_PERIOD]) {
			expect(shockwaveAt(start).opacity).toBe(0);
			expect(shockwaveAt(start + SHOCK_PERIOD / 2).opacity).toBeGreaterThan(0.9);
		}
		let previous = shockwaveAt(0).opacity;
		for (let time = STEP; time < SHOCK_START + 2 * SHOCK_PERIOD; time += STEP) {
			const { opacity } = shockwaveAt(time);
			expect(Math.abs(opacity - previous)).toBeLessThan(MAX_JUMP);
			previous = opacity;
		}
	});
});
