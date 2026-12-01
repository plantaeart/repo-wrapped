import { describe, expect, it } from 'vitest';
import { buildDecodeFrame } from '@/features/wrapped/scenes/buildDecodeFrame';

const NAME = 'acme/rocket-ship';
const GLYPHS = /^[a-z0-9#%&*+=?]$/;

describe('buildDecodeFrame', () => {
	it('T-RW-WEB-144 locks the name left to right, scrambles the rest, keeps length and separators, and ends on the name', () => {
		const half = Array.from(buildDecodeFrame(NAME, 0.5, 7));
		const locked = Math.ceil(NAME.length * 0.5);
		expect(half.slice(0, locked).join('')).toBe(NAME.slice(0, locked));
		half.slice(locked).forEach((character, offset) => {
			const real = NAME.charAt(locked + offset);
			if (/[a-z0-9]/.test(real)) expect(character).toMatch(GLYPHS);
			else expect(character).toBe(real);
		});
		for (const progress of [0, 0.25, 0.75]) {
			const frame = buildDecodeFrame(NAME, progress, 3);
			expect(frame).toHaveLength(NAME.length);
			expect(frame.charAt(4)).toBe('/');
			expect(frame.charAt(11)).toBe('-');
		}
		expect(buildDecodeFrame(NAME, 1, 5)).toBe(NAME);
		expect(buildDecodeFrame(NAME, 0.5, 7)).toBe(buildDecodeFrame(NAME, 0.5, 7));
	});
});
