import { describe, expect, it } from 'vitest';
import { buildMetaballs } from '@/features/wrapped/scenes/buildMetaballs';

const WIDTH = 1280;
const HEIGHT = 720;
const LANGUAGES = [
	{ name: 'Go', percent: 55 },
	{ name: 'TypeScript', percent: 25 },
	{ name: 'Python', percent: 12 },
	{ name: 'other', percent: 8 }
];

describe('buildMetaballs', () => {
	it('T-RW-WEB-125 gives any two blobs an area ratio equal to their percent ratio', () => {
		const blobs = buildMetaballs(LANGUAGES, WIDTH, HEIGHT);
		expect(blobs.map((blob) => blob.name)).toEqual(LANGUAGES.map((language) => language.name));
		for (const [a, first] of blobs.entries()) {
			for (const [b, second] of blobs.entries()) {
				const areas = (first.radius / second.radius) ** 2;
				const percents = (LANGUAGES[a]?.percent ?? 0) / (LANGUAGES[b]?.percent ?? 1);
				expect(areas).toBeCloseTo(percents, 6);
			}
		}
	});

	it('places the blobs repeatably inside the canvas, the biggest one in the middle', () => {
		const blobs = buildMetaballs(LANGUAGES, WIDTH, HEIGHT);
		expect(buildMetaballs(LANGUAGES, WIDTH, HEIGHT)).toEqual(blobs);
		for (const { x, y, radius } of blobs) {
			expect(x - radius).toBeGreaterThanOrEqual(0);
			expect(x + radius).toBeLessThanOrEqual(WIDTH);
			expect(y - radius).toBeGreaterThanOrEqual(0);
			expect(y + radius).toBeLessThanOrEqual(HEIGHT);
		}
		const largest = Math.max(...blobs.map((blob) => blob.radius));
		expect(blobs.find((blob) => blob.radius === largest)?.name).toBe('Go');
	});
});
