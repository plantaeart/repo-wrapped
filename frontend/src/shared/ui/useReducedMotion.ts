import { useSyncExternalStore } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const CHANGE_EVENT = 'change';

function subscribe(onChange: () => void): () => void {
	const query = window.matchMedia(REDUCED_MOTION_QUERY);
	query.addEventListener(CHANGE_EVENT, onChange);
	return () => query.removeEventListener(CHANGE_EVENT, onChange);
}

const getSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;

export function useReducedMotion(): boolean {
	return useSyncExternalStore(subscribe, getSnapshot);
}
