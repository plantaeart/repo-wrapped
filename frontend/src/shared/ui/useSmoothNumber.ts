import { useEffect, useRef, useState } from 'react';
import { SMOOTH_NUMBER_SNAP, SMOOTH_NUMBER_TAU_MS } from '@/shared/constants/story';
import { useDocumentVisibility } from '@/shared/ui/useDocumentVisibility';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

/** Starts at `target` on mount, then eases from the shown value toward each higher `target` frame by frame, never past it and ending exactly on it; the target itself with reduced motion or a hidden tab. */
export function useSmoothNumber(target: number): number {
	const reduced = useReducedMotion();
	const visible = useDocumentVisibility();
	const still = reduced || !visible;
	const [value, setValue] = useState(target);
	const current = useRef(target);

	useEffect(() => {
		if (still || target <= current.current) {
			current.current = target;
			setValue(target);
			return;
		}
		let last = performance.now();
		let frame = 0;
		const step = (now: number) => {
			const gap = target - current.current;
			const eased = gap * (1 - Math.exp(-(now - last) / SMOOTH_NUMBER_TAU_MS));
			last = now;
			current.current = gap - eased < SMOOTH_NUMBER_SNAP ? target : current.current + eased;
			setValue(current.current);
			if (current.current < target) frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
		return () => cancelAnimationFrame(frame);
	}, [target, still]);

	return still ? target : value;
}
