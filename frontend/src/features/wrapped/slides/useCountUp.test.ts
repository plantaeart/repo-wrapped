import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useCountUp } from '@/features/wrapped/slides/useCountUp';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

describe('useCountUp', () => {
	it('T-RW-WEB-049 returns the final figure at once with reduced motion and starts from 0 otherwise', () => {
		stubMatchMedia(true);
		expect(renderHook(() => useCountUp(1234)).result.current).toBe(1234);

		stubMatchMedia(false);
		expect(renderHook(() => useCountUp(1234)).result.current).toBe(0);
	});
});
