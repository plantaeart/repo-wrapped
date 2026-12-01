import { useEffect, useState } from 'react';
import { easeOut } from '@/features/wrapped/slides/easeOut';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';
import { COUNT_UP_MS } from '@/shared/constants/story';

/** Counts from 0 to `target` over `durationMs`, decelerating; the final figure at once with reduced motion. */
export function useCountUp(target: number, durationMs: number = COUNT_UP_MS): number {
	const reducedMotion = useReducedMotion();
	const [value, setValue] = useState(0);

	useEffect(() => {
		if (reducedMotion) return;
		const start = performance.now();
		let frame = 0;
		const step = (now: number) => {
			const progress = Math.min((now - start) / durationMs, 1);
			setValue(Math.round(target * easeOut(progress)));
			if (progress < 1) frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(frame);
	}, [target, durationMs, reducedMotion]);

	return reducedMotion ? target : value;
}
