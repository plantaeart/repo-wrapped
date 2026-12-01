import { describe, expect, it } from 'vitest';
import { readableInk } from '@/features/wrapped/scenes/readableInk';

const WHITE = 0xffffff;
const BLACK = 0x000000;

describe('readableInk', () => {
	it('picks the dark ink on a light background and the light ink on a dark one', () => {
		expect(readableInk(0xeeeeaa, WHITE, BLACK)).toBe(BLACK);
		expect(readableInk(0x221144, WHITE, BLACK)).toBe(WHITE);
	});
});
