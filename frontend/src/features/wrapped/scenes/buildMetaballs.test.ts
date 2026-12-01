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

	it('T-RW-WEB-240 keeps area proportional for wide shares such as 67 and 28.8', () => {
		const [big, mid] = buildMetaballs(
			[
				{ name: 'TypeScript', percent: 67 },
				{ name: 'Rust', percent: 28.8 }
			],
			WIDTH,
			HEIGHT
		);
		expect(((big?.radius ?? 0) / (mid?.radius ?? 1)) ** 2).toBeCloseTo(67 / 28.8, 6);
	});

	it('T-RW-WEB-241 lifts a tiny share to a visible minimum yet keeps it smaller than a bigger one, order preserved', () => {
		const languages = [
			{ name: 'TypeScript', percent: 67 },
			{ name: 'Rust', percent: 28.8 },
			{ name: 'Python', percent: 3.3 },
			{ name: 'CSS', percent: 0.2 },
			{ name: 'JavaScript', percent: 0.2 },
			{ name: 'other', percent: 0.6 }
		];
		const blobs = buildMetaballs(languages, WIDTH, HEIGHT);
		expect(blobs.map((blob) => blob.name)).toEqual(languages.map((language) => language.name));
		const radius = (name: string) => blobs.find((blob) => blob.name === name)?.radius ?? 0;
		expect(radius('CSS')).toBeGreaterThan(radius('TypeScript') * 0.05);
		expect(radius('CSS')).toBeLessThan(radius('Python'));
		expect(radius('other')).toBeGreaterThanOrEqual(radius('CSS'));
		expect(radius('Python') / radius('TypeScript')).toBeCloseTo(Math.sqrt(3.3 / 67), 6);
	});

	it('T-RW-WEB-242 keeps a small blob outside the biggest one so it stays distinct', () => {
		const blobs = buildMetaballs(
			[
				{ name: 'TypeScript', percent: 99.6 },
				{ name: 'CSS', percent: 0.2 }
			],
			WIDTH,
			HEIGHT
		);
		const [big, small] = blobs;
		const gap = Math.hypot((small?.x ?? 0) - (big?.x ?? 0), (small?.y ?? 0) - (big?.y ?? 0));
		expect(gap).toBeGreaterThanOrEqual((big?.radius ?? 0) + (small?.radius ?? 0) - 1e-6);
	});

	it('T-RW-WEB-243 fills the same radius for a single language as before', () => {
		const [only] = buildMetaballs([{ name: 'Go', percent: 100 }], WIDTH, HEIGHT);
		expect(only?.radius).toBeCloseTo(0.22 * Math.min(WIDTH, HEIGHT * 1.2), 6);
	});
});
