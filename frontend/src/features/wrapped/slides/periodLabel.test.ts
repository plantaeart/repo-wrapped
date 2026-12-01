import { describe, expect, it } from 'vitest';
import { periodLabel } from '@/features/wrapped/slides/periodLabel';

describe('periodLabel', () => {
	it('T-RW-WEB-205 prints the last included day, not the exclusive end, and handles open ends', () => {
		expect(periodLabel({ from: '2025-01-01T00:00:00Z', until: '2026-01-01T00:00:00Z' })).toBe(
			'Jan 1, 2025 – Dec 31, 2025'
		);
		expect(periodLabel({ from: '2025-01-01T00:00:00Z' })).toBe('Since Jan 1, 2025');
		expect(periodLabel({ until: '2025-03-01T00:00:00Z' })).toBe('Until Feb 28, 2025');
		expect(periodLabel({ login: 'octocat' })).toBeUndefined();
	});
});
