import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { BaseModal } from '@/shared/ui/base/BaseModal';

function Harness({
	onClose = () => {},
	startOpen = true
}: {
	onClose?: () => void;
	startOpen?: boolean;
}) {
	const [open, setOpen] = useState(startOpen);
	return (
		<>
			<button onClick={() => setOpen(true)}>Opener</button>
			<BaseModal
				open={open}
				title="Token"
				closeLabel="Close"
				onClose={() => {
					onClose();
					setOpen(false);
				}}
			>
				<input aria-label="Field" />
			</BaseModal>
		</>
	);
}

describe('BaseModal', () => {
	it('T-RW-WEB-069 is a dialog named by its title with the focus inside', () => {
		render(<Harness />);
		const dialog = screen.getByRole('dialog', { name: 'Token' });
		expect(dialog).toContainElement(document.activeElement as HTMLElement);
	});

	it('T-RW-WEB-070 asks to close on Escape, on the close button and on the backdrop', async () => {
		const user = userEvent.setup();
		for (const close of [
			() => user.keyboard('{Escape}'),
			() => user.click(screen.getByRole('button', { name: 'Close' })),
			() => user.click(screen.getByRole('dialog'))
		]) {
			const onClose = vi.fn();
			const { unmount } = render(<Harness onClose={onClose} />);
			await close();
			expect(onClose).toHaveBeenCalledOnce();
			unmount();
		}
		// A press that starts inside the dialog and ends on the backdrop (text selection) does not close it.
		const onClose = vi.fn();
		render(<Harness onClose={onClose} />);
		fireEvent.pointerDown(screen.getByLabelText('Field'));
		fireEvent.click(screen.getByRole('dialog'));
		expect(onClose).not.toHaveBeenCalled();
	});

	it('T-RW-WEB-071 gives the focus back to the element that opened it', async () => {
		const user = userEvent.setup();
		render(<Harness startOpen={false} />);
		await user.click(screen.getByRole('button', { name: 'Opener' }));
		await user.keyboard('{Escape}');
		expect(screen.getByRole('button', { name: 'Opener' })).toHaveFocus();
	});

	it('T-RW-WEB-072 keeps its content out of the accessibility tree while closed', () => {
		render(<Harness startOpen={false} />);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(screen.queryByLabelText('Field')).not.toBeInTheDocument();
	});
});
