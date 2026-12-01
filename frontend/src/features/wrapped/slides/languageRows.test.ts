import { describe, expect, it } from 'vitest';
import { languageRows } from '@/features/wrapped/slides/languageRows';

describe('languageRows', () => {
	it('T-RW-WEB-142 keeps the ranking, puts other last, fills each meter to its true share and colors by rank', () => {
		const rows = languageRows([
			{ name: 'Go', percent: 55 },
			{ name: 'other', percent: 8 },
			{ name: 'TypeScript', percent: 25 },
			{ name: 'Python', percent: 12 }
		]);
		expect(rows.map((row) => row.name)).toEqual(['Go', 'TypeScript', 'Python', 'other']);
		expect(rows.map((row) => row.fraction)).toEqual([0.55, 0.25, 0.12, 0.08]);
		expect(rows.map((row) => row.other)).toEqual([false, false, false, true]);
		expect(rows[0]?.color).toBe('var(--language-1)');
		expect(rows[1]?.color).toBe('var(--language-2)');
		expect(rows[3]?.color).toBe('var(--language-other)');
	});
});
