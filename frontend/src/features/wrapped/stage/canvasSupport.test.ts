import { afterEach, describe, expect, it, vi } from 'vitest';
import { canvasSupported, hasWebGl } from '@/features/wrapped/stage/canvasSupport';

describe('canvas support', () => {
	afterEach(() => vi.restoreAllMocks());

	it('T-RW-WEB-112 is false without WebGL and with reduced motion, true with WebGL otherwise', () => {
		expect(hasWebGl()).toBe(false);
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as never);
		expect(hasWebGl()).toBe(true);
		expect(canvasSupported(false, hasWebGl())).toBe(true);
		expect(canvasSupported(true, true)).toBe(false);
		expect(canvasSupported(false, false)).toBe(false);
	});
});
