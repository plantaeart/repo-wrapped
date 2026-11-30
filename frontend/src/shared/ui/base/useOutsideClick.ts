import { useEffect, type RefObject } from 'react';

const POINTER_DOWN = 'mousedown';

/** Calls `onOutside` for a pointer press outside `ref` while `active`. */
export function useOutsideClick(
	ref: RefObject<HTMLElement | null>,
	active: boolean,
	onOutside: () => void
) {
	useEffect(() => {
		if (!active) return;
		const listener = (event: MouseEvent) => {
			if (event.target instanceof Node && !ref.current?.contains(event.target)) onOutside();
		};
		document.addEventListener(POINTER_DOWN, listener);
		return () => document.removeEventListener(POINTER_DOWN, listener);
	}, [ref, active, onOutside]);
}
