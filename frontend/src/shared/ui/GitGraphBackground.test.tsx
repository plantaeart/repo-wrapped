import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AnimationState } from '@/shared/ui/animationState';
import { GitGraphBackground } from '@/shared/ui/GitGraphBackground';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';

const setVisibility = (state: DocumentVisibilityState) => {
	Object.defineProperty(document, 'visibilityState', { value: state, configurable: true });
	act(() => {
		document.dispatchEvent(new Event('visibilitychange'));
	});
};

const travelers = (container: HTMLElement) => container.querySelectorAll('[class*="traveler"]');

describe('GitGraphBackground', () => {
	afterEach(() => {
		cleanup();
		setVisibility('visible');
	});

	it('T-RW-WEB-074 is hidden from assistive technology and holds nothing focusable', () => {
		const { container } = render(<GitGraphBackground />);
		expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
		expect(
			container.querySelectorAll('a, button, input, select, textarea, [tabindex]')
		).toHaveLength(0);
	});

	it('T-RW-WEB-076 renders one still frame when motion is reduced', () => {
		stubMatchMedia(true);
		const { container } = render(<GitGraphBackground />);
		expect(container.querySelector('svg')).toHaveAttribute('data-animation', AnimationState.STILL);
		expect(travelers(container)).toHaveLength(0);
	});

	it('T-RW-WEB-077 pauses while the document is hidden and resumes when it is visible', () => {
		const { container } = render(<GitGraphBackground />);
		const svg = container.querySelector('svg');
		expect(svg).toHaveAttribute('data-animation', AnimationState.RUNNING);
		expect(travelers(container).length).toBeGreaterThan(0);
		setVisibility('hidden');
		expect(svg).toHaveAttribute('data-animation', AnimationState.PAUSED);
		expect(travelers(container)).toHaveLength(0);
		setVisibility('visible');
		expect(svg).toHaveAttribute('data-animation', AnimationState.RUNNING);
	});
});
