import { describe, expect, it } from 'vitest';
import { initialsOf } from '@/features/wrapped/scenes/initialsOf';

describe('initialsOf', () => {
	it('takes the first letters of the first two words', () => {
		expect(initialsOf('ada lovelace byron')).toBe('AL');
		expect(initialsOf('grace-hopper')).toBe('GH');
	});

	it('takes one letter from a one-word name and none from an empty one', () => {
		expect(initialsOf('Linus')).toBe('L');
		expect(initialsOf('')).toBe('');
	});
});
