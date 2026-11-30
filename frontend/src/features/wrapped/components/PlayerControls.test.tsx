import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { PlayerControls } from '@/features/wrapped/components/PlayerControls';
import { messages } from '@/shared/i18n/messages';

const noop = () => {};
const mount = (paused: boolean, isLast = false) =>
	render(
		<PlayerControls
			paused={paused}
			isLast={isLast}
			onPrevious={noop}
			onNext={noop}
			onTogglePause={noop}
			onReplay={noop}
			onClose={noop}
		/>
	);

describe('PlayerControls', () => {
	afterEach(cleanup);

	it('T-RW-WEB-087 gives each control an accessible name from the messages', () => {
		mount(false, true);
		for (const name of [
			messages.player.previous,
			messages.player.pause,
			messages.player.next,
			messages.player.replay,
			messages.player.close
		]) {
			expect(screen.getByRole('button', { name })).toBeInTheDocument();
		}
	});

	it('T-RW-WEB-088 names the pause control Resume while paused and Pause otherwise', () => {
		const { unmount } = mount(true);
		expect(screen.getByRole('button', { name: messages.player.resume })).toBeInTheDocument();
		unmount();
		mount(false);
		expect(screen.getByRole('button', { name: messages.player.pause })).toBeInTheDocument();
	});

	it('T-RW-WEB-089 is reachable with Tab in the order previous, pause, next, close', async () => {
		mount(false);
		const user = userEvent.setup();
		await user.tab();
		for (const name of [
			messages.player.previous,
			messages.player.pause,
			messages.player.next,
			messages.player.close
		]) {
			expect(screen.getByRole('button', { name })).toHaveFocus();
			await user.tab();
		}
	});
});
