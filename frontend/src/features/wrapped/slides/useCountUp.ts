import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/features/wrapped/hooks/useReducedMotion';
import { COUNT_UP_MS } from '@/shared/constants/story';

/** Counts from 0 to `target` over `COUNT_UP_MS`; the final figure at once with reduced motion. */
export function useCountUp(target: number): number {
	const reducedMotion = useReducedMotion();
	const [value, setValue] = useState(0);

	useEffect(() => {
		if (reducedMotion) return;
		const start = performance.now();
		let frame = 0;
		const step = (now: number) => {
			const progress = Math.min((now - start) / COUNT_UP_MS, 1);
			setValue(Math.round(target * progress));
			if (progress < 1) frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(frame);
	}, [target, reducedMotion]);

	return reducedMotion ? target : value;
}
