import { useSyncExternalStore } from 'react';

const VISIBILITY_CHANGE = 'visibilitychange';
const VISIBLE = 'visible';

function subscribe(onChange: () => void): () => void {
	document.addEventListener(VISIBILITY_CHANGE, onChange);
	return () => document.removeEventListener(VISIBILITY_CHANGE, onChange);
}

/** Whether the tab is on screen. */
export function useDocumentVisibility(): boolean {
	return useSyncExternalStore(subscribe, () => document.visibilityState === VISIBLE);
}
