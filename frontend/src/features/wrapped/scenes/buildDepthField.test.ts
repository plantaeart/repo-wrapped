import { describe, expect, it } from 'vitest';
import { buildDepthField } from '@/features/wrapped/scenes/buildDepthField';

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

describe('buildDepthField', () => {
	it('T-RW-WEB-140 repeats for one seed and makes nearer layers larger and faster', () => {
		const field = buildDepthField(90, 3, 7);
		expect(buildDepthField(90, 3, 7)).toEqual(field);
		expect(field).toHaveLength(90);
		const layer = (index: number) => field.filter((particle) => particle.layer === index);
		for (const [far, near] of [
			[0, 1],
			[1, 2]
		] as const) {
			expect(mean(layer(near).map((p) => p.size))).toBeGreaterThan(
				mean(layer(far).map((p) => p.size))
			);
			expect(mean(layer(near).map((p) => p.speed))).toBeGreaterThan(
				mean(layer(far).map((p) => p.speed))
			);
		}
		expect(field.every((p) => p.x >= 0 && p.x < 1 && p.y >= 0 && p.y < 1)).toBe(true);
	});
});
