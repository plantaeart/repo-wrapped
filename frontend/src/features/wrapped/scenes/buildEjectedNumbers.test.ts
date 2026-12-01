import { describe, expect, it } from 'vitest';
import { buildEjectedNumbers } from '@/features/wrapped/scenes/buildEjectedNumbers';
import { ImpactKind } from '@/features/wrapped/scenes/impactKind';

const SEED = 7;

describe('buildEjectedNumbers', () => {
	it('T-RW-WEB-138 gives the added figure rightward and the removed one leftward, both upward', () => {
		const figures = buildEjectedNumbers(900, 100, SEED);
		expect(figures).toHaveLength(2);
		const [added, removed] = figures;
		expect(added?.kind).toBe(ImpactKind.ADDITION);
		expect(added?.value).toBe(900);
		expect(added?.vx).toBeGreaterThan(0);
		expect(removed?.kind).toBe(ImpactKind.DELETION);
		expect(removed?.value).toBe(100);
		expect(removed?.vx).toBeLessThan(0);
		expect(added?.vy).toBeLessThan(0);
		expect(removed?.vy).toBeLessThan(0);
	});

	it('is the same twice for one seed', () => {
		expect(buildEjectedNumbers(900, 100, SEED)).toEqual(buildEjectedNumbers(900, 100, SEED));
	});
});
