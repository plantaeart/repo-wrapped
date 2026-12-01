import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BaseProgress } from '@/shared/ui/base/BaseProgress';
import { AnimationState } from '@/shared/ui/animationState';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

const setVisibility = (state: DocumentVisibilityState) => {
	Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
	act(() => {
		document.dispatchEvent(new Event('visibilitychange'));
	});
};

describe('BaseProgress', () => {
	afterEach(() => setVisibility('visible'));

	it('T-RW-WEB-107 is a named progressbar exposing its minimum, maximum and current value', () => {
		render(<BaseProgress label="Progress" value={2} max={6} />);
		const bar = screen.getByRole('progressbar', { name: 'Progress' });
		expect(bar).toHaveAttribute('aria-valuemin', '0');
		expect(bar).toHaveAttribute('aria-valuemax', '6');
		expect(bar).toHaveAttribute('aria-valuenow', '2');
	});

	it('T-RW-WEB-225 without a value is an indeterminate bar that loops, stills on reduced motion and pauses while hidden', () => {
		render(<BaseProgress label="Counting" />);
		const bar = screen.getByRole('progressbar', { name: 'Counting' });
		expect(bar).not.toHaveAttribute('aria-valuenow');
		expect(bar).toHaveAttribute('data-animation', AnimationState.RUNNING);
		setVisibility('hidden');
		expect(bar).toHaveAttribute('data-animation', AnimationState.PAUSED);
		setVisibility('visible');
		stubMatchMedia(true);
		render(<BaseProgress label="Reduced" />);
		expect(screen.getByRole('progressbar', { name: 'Reduced' })).toHaveAttribute(
			'data-animation',
			AnimationState.STILL
		);
	});
});
