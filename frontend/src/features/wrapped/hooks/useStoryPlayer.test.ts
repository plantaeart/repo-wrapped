import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useStoryPlayer } from '@/features/wrapped/hooks/useStoryPlayer';
import { SLIDE_DURATION_MS } from '@/shared/constants/story';
import { PlayerKey } from '@/shared/enums/playerKey';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

const SLIDES = 3;
const press = (key: string) =>
	act(() => {
		window.dispatchEvent(new KeyboardEvent('keydown', { key }));
	});
const elapse = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('useStoryPlayer', () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it('T-RW-WEB-034 reaches the third slide after two durations and then stops advancing', () => {
		const { result } = renderHook(() => useStoryPlayer(SLIDES));
		elapse(SLIDE_DURATION_MS * 2);
		expect(result.current.index).toBe(2);
		elapse(SLIDE_DURATION_MS * 2);
		expect(result.current.index).toBe(2);
	});

	it('T-RW-WEB-035 goes back with ArrowLeft and never before the first slide', () => {
		const { result } = renderHook(() => useStoryPlayer(SLIDES));
		press(PlayerKey.NEXT);
		expect(result.current.index).toBe(1);
		press(PlayerKey.PREVIOUS);
		press(PlayerKey.PREVIOUS);
		expect(result.current.index).toBe(0);
	});

	it('T-RW-WEB-036 stops the timer on Space and resumes on a second Space', () => {
		const { result } = renderHook(() => useStoryPlayer(SLIDES));
		press(PlayerKey.PAUSE);
		elapse(SLIDE_DURATION_MS * 2);
		expect(result.current.index).toBe(0);
		press(PlayerKey.PAUSE);
		elapse(SLIDE_DURATION_MS);
		expect(result.current.index).toBe(1);

		const button = document.body.appendChild(document.createElement('button'));
		act(() => {
			button.dispatchEvent(new KeyboardEvent('keydown', { key: PlayerKey.PAUSE, bubbles: true }));
		});
		expect(result.current.paused).toBe(false);
		button.remove();
	});

	it('T-RW-WEB-038 never advances by itself with reduced motion', () => {
		stubMatchMedia(true);
		const { result } = renderHook(() => useStoryPlayer(SLIDES));
		elapse(SLIDE_DURATION_MS * 2);
		expect(result.current.index).toBe(0);
	});
});
