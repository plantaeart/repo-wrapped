import { describe, expect, it } from 'vitest';
import { shortenName } from '@/features/wrapped/scenes/shortenName';

describe('shortenName', () => {
	it('keeps a name that fits', () => {
		expect(shortenName('Ada', 3)).toBe('Ada');
	});

	it('cuts a longer name to the limit, ending with an ellipsis', () => {
		const shortened = shortenName('Margaret Hamilton', 8);
		expect(Array.from(shortened)).toHaveLength(8);
		expect(shortened.endsWith('…')).toBe(true);
	});

	it('never splits a character made of two code units', () => {
		expect(shortenName('😀😀😀😀', 3)).toBe('😀😀…');
	});
});
