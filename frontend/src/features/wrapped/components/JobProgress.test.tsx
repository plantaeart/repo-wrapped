import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { JobProgress } from '@/features/wrapped/components/JobProgress';
import { JobStage } from '@/shared/enums/jobStage';
import { messages } from '@/shared/i18n/messages';
import { AnimationState } from '@/shared/ui/animationState';
import { stubMatchMedia } from '@/test_support/stubMatchMedia';
import { renderWithProviders } from '@/test_support/renderWithProviders';

const countBar = () => screen.queryByRole('progressbar', { name: messages.wrapped.countLabel });

const FRAME_MS = 16;
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const shown = () => Number(countBar()?.getAttribute('aria-valuenow'));
const setHidden = (hidden: boolean) =>
	act(() => {
		Object.defineProperty(document, 'visibilityState', {
			value: hidden ? 'hidden' : 'visible',
			configurable: true
		});
		document.dispatchEvent(new Event('visibilitychange'));
	});

describe('JobProgress', () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
	});
	afterEach(() => {
		vi.useRealTimers();
		stubMatchMedia(false);
		setHidden(false);
	});

	it('T-RW-WEB-206 adds a count bar with its percentage when the total is known', () => {
		renderWithProviders(<JobProgress stage={JobStage.COMMITS} current={1200} total={5000} />);
		advance(10_000);
		expect(countBar()).toHaveAttribute('aria-valuenow', '1200');
		expect(countBar()).toHaveAttribute('aria-valuemax', '5000');
		const status = screen.getByRole('status');
		expect(status).toHaveTextContent('1,200 / 5,000');
		expect(status).toHaveTextContent('24%');
		expect(screen.getAllByRole('progressbar')).toHaveLength(2);
	});

	it('T-RW-WEB-207 clamps the count to the total', () => {
		renderWithProviders(<JobProgress stage={JobStage.COMMITS} current={6000} total={5000} />);
		advance(10_000);
		expect(countBar()).toHaveAttribute('aria-valuenow', '5000');
		expect(screen.getByRole('status')).toHaveTextContent('5,000 / 5,000');
		expect(screen.getByRole('status')).toHaveTextContent('100%');
	});

	it('T-RW-WEB-208 keeps the plain counter beside an indeterminate bar while the total is unknown', () => {
		renderWithProviders(<JobProgress stage={JobStage.COMMITS} current={200} total={0} />);
		expect(countBar()).not.toHaveAttribute('aria-valuenow');
		expect(screen.getAllByRole('progressbar')).toHaveLength(2);
		expect(screen.getByRole('status')).toHaveTextContent('200');
		expect(screen.getByRole('status')).not.toHaveTextContent('%');
	});

	it('T-RW-WEB-222 shows the counting message with an indeterminate bar until the total arrives', () => {
		const { rerender } = renderWithProviders(
			<JobProgress stage={JobStage.COMMITS} current={0} total={0} />
		);
		expect(countBar()).not.toHaveAttribute('aria-valuenow');
		expect(screen.getByRole('status')).toHaveTextContent(messages.wrapped.counting.commits);
		rerender(<JobProgress stage={JobStage.COMMITS} current={0} total={5000} />);
		expect(countBar()).toHaveAttribute('aria-valuenow', '0');
		expect(countBar()).toHaveAttribute('aria-valuemax', '5000');
		expect(screen.getByRole('status')).not.toHaveTextContent(messages.wrapped.counting.commits);
	});

	it('T-RW-WEB-223 keeps a single bar for a stage that counts nothing', () => {
		renderWithProviders(<JobProgress stage={JobStage.LANGUAGES} current={0} total={0} />);
		expect(countBar()).toBeNull();
		expect(screen.getAllByRole('progressbar')).toHaveLength(1);
	});

	it('T-RW-WEB-224 stills the indeterminate bar on reduced motion', () => {
		stubMatchMedia(true);
		renderWithProviders(<JobProgress stage={JobStage.COMMITS} current={0} total={0} />);
		expect(countBar()).toHaveAttribute('data-animation', AnimationState.STILL);
	});

	it('T-RW-WEB-227 eases toward the count without overshooting or going back, then lands on it', () => {
		const { rerender } = renderWithProviders(
			<JobProgress stage={JobStage.COMMITS} current={0} total={5000} />
		);
		rerender(<JobProgress stage={JobStage.COMMITS} current={1200} total={5000} />);
		let previous = shown();
		expect(previous).toBe(0);
		for (let i = 0; i < 20; i++) {
			advance(FRAME_MS);
			expect(shown()).toBeGreaterThanOrEqual(previous);
			expect(shown()).toBeLessThanOrEqual(1200);
			previous = shown();
		}
		expect(previous).toBeGreaterThan(0);
		expect(previous).toBeLessThan(1200);
		advance(10_000);
		expect(shown()).toBe(1200);
		expect(screen.getByRole('status')).toHaveTextContent('1,200 / 5,000');
	});

	it('T-RW-WEB-228 shows the count at once on reduced motion', () => {
		stubMatchMedia(true);
		renderWithProviders(<JobProgress stage={JobStage.COMMITS} current={1200} total={5000} />);
		expect(shown()).toBe(1200);
		expect(screen.getByRole('status')).toHaveTextContent('24%');
	});

	it('T-RW-WEB-229 shows 100% only once the count reaches the total', () => {
		const { rerender } = renderWithProviders(
			<JobProgress stage={JobStage.COMMITS} current={4990} total={5000} />
		);
		advance(FRAME_MS * 5);
		expect(screen.getByRole('status')).not.toHaveTextContent('100%');
		advance(10_000);
		expect(screen.getByRole('status')).toHaveTextContent('99%');
		rerender(<JobProgress stage={JobStage.COMMITS} current={5000} total={5000} />);
		advance(10_000);
		expect(screen.getByRole('status')).toHaveTextContent('100%');
	});

	it('T-RW-WEB-230 snaps to the count while the tab is hidden', () => {
		const { rerender } = renderWithProviders(
			<JobProgress stage={JobStage.COMMITS} current={0} total={5000} />
		);
		rerender(<JobProgress stage={JobStage.COMMITS} current={1200} total={5000} />);
		advance(FRAME_MS * 2);
		expect(shown()).toBeLessThan(1200);
		setHidden(true);
		expect(shown()).toBe(1200);
	});

	it('T-RW-WEB-231 starts again at the first count of the new stage when the stage changes', () => {
		const { rerender } = renderWithProviders(
			<JobProgress stage={JobStage.COMMITS} current={5000} total={5000} />
		);
		advance(10_000);
		expect(shown()).toBe(5000);
		rerender(<JobProgress stage={JobStage.PULL_REQUESTS} current={0} total={2000} />);
		expect(shown()).toBe(0);
	});

	it('T-RW-WEB-233 shows the count at once when mounted mid-job, then eases up from it without regress', () => {
		const { rerender } = renderWithProviders(
			<JobProgress stage={JobStage.COMMITS} current={3000} total={5000} />
		);
		expect(shown()).toBe(3000);
		rerender(<JobProgress stage={JobStage.COMMITS} current={3500} total={5000} />);
		let previous = shown();
		expect(previous).toBe(3000);
		for (let i = 0; i < 20; i++) {
			advance(FRAME_MS);
			expect(shown()).toBeGreaterThanOrEqual(previous);
			expect(shown()).toBeLessThanOrEqual(3500);
			previous = shown();
		}
		advance(10_000);
		expect(shown()).toBe(3500);
	});
});
