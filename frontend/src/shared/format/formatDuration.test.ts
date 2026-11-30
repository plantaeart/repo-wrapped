import { describe, expect, it } from 'vitest';
import { formatDuration } from '@/shared/format/formatDuration';

describe('formatDuration', () => {
	it.each([
		[0.5, '30 minutes'],
		[0.999, '1 hour'],
		[1, '1 hour'],
		[23.6, '1 day'],
		[36, '2 days']
	])('formats %s hours as %s', (hours, expected) => {
		expect(formatDuration(hours)).toBe(expected);
	});
});
