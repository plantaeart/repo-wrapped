import { describe, expect, it } from 'vitest';
import { buildPodium } from '@/features/wrapped/scenes/buildPodium';

const TOP = [
	{ name: 'a', login: 'login-a', commits: 120, sharePercent: 50 },
	{ name: 'b', login: 'login-b', commits: 60, sharePercent: 25 },
	{ name: 'c', commits: 30, sharePercent: 12 }
];

describe('buildPodium', () => {
	it('T-RW-WEB-119 puts rank one tallest in the middle, rank two left and rank three right', () => {
		const columns = buildPodium(TOP);
		expect(columns.map((column) => column.rank)).toEqual([1, 2, 3]);
		expect(columns.map((column) => column.slot)).toEqual([0, -1, 1]);
		expect(columns.map((column) => column.height)).toEqual([1, 0.5, 0.25]);
		expect(columns.map((column) => column.name)).toEqual(['a', 'b', 'c']);
		expect(columns.map((column) => column.login)).toEqual(['login-a', 'login-b', undefined]);
		expect(columns.map((column) => column.commits)).toEqual([120, 60, 30]);
	});

	it('draws only the contributors that exist', () => {
		expect(buildPodium(TOP.slice(0, 1))).toHaveLength(1);
		expect(buildPodium(undefined)).toEqual([]);
	});
});
