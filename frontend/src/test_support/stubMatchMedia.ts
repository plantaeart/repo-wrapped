import { vi } from 'vitest';

/** jsdom has no matchMedia: every query answers `matches` and never changes. */
export function stubMatchMedia(matches: boolean): void {
	vi.stubGlobal(
		'matchMedia',
		vi.fn().mockReturnValue({
			matches,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn()
		})
	);
}
