import { seededRandom } from '@/shared/ui/seededRandom';

const GLYPHS = 'abcdefghijklmnopqrstuvwxyz0123456789#%&*+=?';
const SCRAMBLABLE = /[\p{L}\p{N}]/u;

/**
 * One frame of the decode reveal of a name: the leading `progress` share of the characters shows as typed, the
 * others as scrambled glyphs picked by `seed` (a new seed per frame makes them flicker). Anything that is not a
 * letter or a digit (the separator, dashes) never scrambles.
 */
export function buildDecodeFrame(text: string, progress: number, seed: number): string {
	const characters = Array.from(text);
	const locked = progress * characters.length;
	const random = seededRandom(seed);
	return characters
		.map((character, index) => {
			const glyph = GLYPHS.charAt(Math.floor(random() * GLYPHS.length));
			return index < locked || !SCRAMBLABLE.test(character) ? character : glyph;
		})
		.join('');
}
