import { describe, expect, it } from 'vitest';
import { buildCommitRain } from '@/features/wrapped/scenes/buildCommitRain';
import { CommitDropKind } from '@/features/wrapped/scenes/commitDropKind';

const ADDITIONS = 300;
const DELETIONS = 100;
const LIMIT = 40;
const SEED = 3;
const RATIO = 3;

describe('buildCommitRain', () => {
	it('T-RW-WEB-117 keeps green three times red and stays within the limit', () => {
		const drops = buildCommitRain(ADDITIONS, DELETIONS, LIMIT, SEED);
		const green = drops.filter((drop) => drop.kind === CommitDropKind.Addition).length;
		const red = drops.filter((drop) => drop.kind === CommitDropKind.Deletion).length;
		expect(drops.length).toBeLessThanOrEqual(LIMIT);
		expect(green).toBe(red * RATIO);
	});
});
