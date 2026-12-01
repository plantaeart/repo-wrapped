import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StoryPlayer } from '@/features/wrapped/components/StoryPlayer';
import { HOLD_MS } from '@/shared/constants/story';
import { messages } from '@/shared/i18n/messages';
import { slidesFixture } from '@/test_support/storyFixture';

const mount = () => render(<StoryPlayer slides={slidesFixture} onClose={vi.fn()} />);
const next = () => fireEvent.click(screen.getByRole('button', { name: messages.player.next }));

const STAGE_WIDTH = 100;
const LEFT_X = 10;
const RIGHT_X = 80;

describe('StoryPlayer', () => {
	afterEach(() => vi.restoreAllMocks());

	it('T-RW-WEB-033 shows one segment per slide with the first active', () => {
		mount();
		const segments = screen.getAllByRole('listitem');
		expect(segments).toHaveLength(slidesFixture.length);
		expect(segments[0]).toHaveAttribute('aria-current', 'step');
		expect(segments[1]).not.toHaveAttribute('aria-current');
	});

	it('T-RW-WEB-037 returns to the first slide with Replay on the last one', () => {
		mount();
		next();
		next();
		expect(screen.getByRole('heading', { name: 'languages' })).toBeInTheDocument();
		fireEvent.click(screen.getByRole('button', { name: messages.player.replay }));
		expect(screen.getByRole('heading', { name: 'overview' })).toBeInTheDocument();
	});

	it('T-RW-WEB-039 names every control and the progress list', () => {
		mount();
		next();
		next();
		const { player } = messages;
		for (const name of [player.previous, player.pause, player.next, player.replay, player.close])
			expect(screen.getByRole('button', { name })).toBeInTheDocument();
		expect(screen.getByRole('list', { name: player.progress })).toBeInTheDocument();
	});

	it('T-RW-WEB-056 moves by tap zone and ignores the release of a long hold', () => {
		vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
			left: 0,
			width: STAGE_WIDTH
		} as DOMRect);
		vi.useFakeTimers({ toFake: ['Date'] });
		mount();
		const slide = () => screen.getByRole('heading');
		fireEvent.click(slide(), { clientX: RIGHT_X });
		expect(slide()).toHaveTextContent('busiest_day');
		fireEvent.click(slide(), { clientX: LEFT_X });
		expect(slide()).toHaveTextContent('overview');

		fireEvent.pointerDown(slide());
		vi.advanceTimersByTime(HOLD_MS + 1);
		fireEvent.pointerUp(slide());
		fireEvent.click(slide(), { clientX: RIGHT_X });
		expect(slide()).toHaveTextContent('overview');
		vi.useRealTimers();
	});

	it('T-RW-WEB-104 marks the slide as entering forward, then back, after next and previous', () => {
		const { container } = mount();
		const direction = () =>
			container.querySelector('[data-direction]')?.getAttribute('data-direction');
		next();
		expect(direction()).toBe('forward');
		fireEvent.click(screen.getByRole('button', { name: messages.player.previous }));
		expect(direction()).toBe('back');
	});
});
