import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from '@/features/wrapped/hooks/useReducedMotion';
import { PROGRESS_TICK_MS, SLIDE_DURATION_MS } from '@/shared/constants/story';
import { PlayerKey } from '@/shared/enums/playerKey';

const KEYDOWN = 'keydown';
const START = { index: 0, elapsed: 0 };

/** Which of `count` slides is shown and how far its timer got; the timer never runs with reduced motion. */
export function useStoryPlayer(count: number) {
	const reducedMotion = useReducedMotion();
	const [position, setPosition] = useState(START);
	const [paused, setPaused] = useState(false);
	const [held, setHeld] = useState(false);
	const last = count - 1;
	const isLast = position.index >= last;
	const running =
		!reducedMotion && !paused && !held && !(isLast && position.elapsed >= SLIDE_DURATION_MS);

	useEffect(() => {
		if (!running) return;
		const timer = setInterval(() => {
			setPosition((p) => {
				const elapsed = p.elapsed + PROGRESS_TICK_MS;
				if (elapsed < SLIDE_DURATION_MS) return { ...p, elapsed };
				return p.index < last
					? { index: p.index + 1, elapsed: 0 }
					: { index: p.index, elapsed: SLIDE_DURATION_MS };
			});
		}, PROGRESS_TICK_MS);
		return () => clearInterval(timer);
	}, [running, last]);

	const next = useCallback(
		() => setPosition((p) => (p.index < last ? { index: p.index + 1, elapsed: 0 } : p)),
		[last]
	);
	const previous = useCallback(
		() => setPosition((p) => ({ index: Math.max(p.index - 1, 0), elapsed: 0 })),
		[]
	);
	const togglePause = useCallback(() => setPaused((value) => !value), []);
	const replay = useCallback(() => {
		setPosition(START);
		setPaused(false);
	}, []);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			switch (event.key) {
				case PlayerKey.NEXT:
					return next();
				case PlayerKey.PREVIOUS:
					return previous();
				case PlayerKey.PAUSE:
					// A focused button already reacts to Space itself.
					if (event.target instanceof HTMLButtonElement) return;
					event.preventDefault();
					return togglePause();
			}
		};
		window.addEventListener(KEYDOWN, onKeyDown);
		return () => window.removeEventListener(KEYDOWN, onKeyDown);
	}, [next, previous, togglePause]);

	return {
		index: position.index,
		progress: reducedMotion ? 1 : position.elapsed / SLIDE_DURATION_MS,
		reducedMotion,
		paused,
		isLast,
		next,
		previous,
		togglePause,
		hold: () => setHeld(true),
		release: () => setHeld(false),
		replay
	};
}
