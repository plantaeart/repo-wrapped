import { describe, expect, it } from 'vitest';
import { buildImpact } from '@/features/wrapped/scenes/buildImpact';
import { ImpactKind } from '@/features/wrapped/scenes/impactKind';

const SEED = 7;

describe('buildImpact', () => {
	it('T-RW-WEB-123 is the same twice for one seed and differs for another', () => {
		expect(buildImpact(900, 100, SEED)).toEqual(buildImpact(900, 100, SEED));
		expect(buildImpact(900, 100, SEED)).not.toEqual(buildImpact(900, 100, SEED + 1));
	});

	it('never yields fewer pieces for a larger change, within a floor and a cap', () => {
		const sizes = [0, 1, 10, 100, 1_000, 10_000, 1_000_000, 1_000_000_000];
		const counts = sizes.map((total) => buildImpact(total, 0, SEED).debris.length);
		counts.forEach((count, index) => {
			expect(count).toBeGreaterThanOrEqual(counts[0] ?? 0);
			expect(count).toBeGreaterThan(0);
			if (index > 0) {
				expect(count).toBeGreaterThanOrEqual(counts[index - 1] ?? 0);
			}
		});
		expect(counts[0]).toBeGreaterThan(0);
		expect(counts[counts.length - 1]).toBe(counts[counts.length - 2]);
		expect(counts[counts.length - 1]).toBeLessThan(1_000);
	});

	it('follows the additions to deletions ratio in the kinds', () => {
		const { debris } = buildImpact(100_000, 100_000, SEED);
		const additionShare =
			debris.filter((piece) => piece.kind === ImpactKind.ADDITION).length / debris.length;
		expect(additionShare).toBeGreaterThan(0.3);
		expect(additionShare).toBeLessThan(0.7);
		expect(
			buildImpact(500, 0, SEED).debris.every((piece) => piece.kind === ImpactKind.ADDITION)
		).toBe(true);
		expect(
			buildImpact(0, 500, SEED).debris.every((piece) => piece.kind === ImpactKind.DELETION)
		).toBe(true);
	});
});
