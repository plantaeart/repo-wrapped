import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaseSelect } from '@/shared/ui/base/BaseSelect';

const OPTIONS = [
	{ value: 'octocat', label: 'Octocat' },
	{ value: 'hubot', label: 'Hubot' },
	{ value: 'octavia', label: 'Octavia' }
];

function renderSelect(props: Partial<Parameters<typeof BaseSelect>[0]> = {}) {
	const onChange = vi.fn();
	render(
		<BaseSelect
			options={OPTIONS}
			value={undefined}
			onChange={onChange}
			label="Who"
			placeholder="Pick one"
			searchLabel="Search"
			emptyText="Nothing"
			{...props}
		/>
	);
	return { onChange, user: userEvent.setup() };
}

const trigger = () => screen.getByRole('button', { name: /Who/ });

describe('BaseSelect', () => {
	it('T-RW-WEB-063 shows the selected label or the placeholder on a listbox trigger', () => {
		const { unmount } = render(
			<BaseSelect
				options={OPTIONS}
				value="hubot"
				onChange={() => {}}
				label="Who"
				placeholder="Pick one"
				searchLabel="Search"
				emptyText="Nothing"
			/>
		);
		expect(trigger()).toHaveTextContent('Hubot');
		expect(trigger()).toHaveAttribute('aria-haspopup', 'listbox');
		expect(trigger()).toHaveAttribute('aria-expanded', 'false');
		unmount();
		renderSelect();
		expect(trigger()).toHaveTextContent('Pick one');
	});

	it('T-RW-WEB-064 opens on click, Enter and ArrowDown with the selected option marked', async () => {
		const { user } = renderSelect({ value: 'hubot' });
		await user.click(trigger());
		expect(screen.getAllByRole('option')).toHaveLength(3);
		expect(screen.getByRole('option', { name: 'Hubot' })).toHaveAttribute('aria-selected', 'true');
		await user.keyboard('{Escape}');
		trigger().focus();
		await user.keyboard('{Enter}');
		expect(screen.getAllByRole('option')).toHaveLength(3);
		await user.keyboard('{Escape}');
		await user.keyboard('{ArrowDown}');
		expect(screen.getAllByRole('option')).toHaveLength(3);
	});

	it('T-RW-WEB-065 filters by the typed text, ignoring case, and shows an empty message', async () => {
		const { user } = renderSelect({ searchable: true });
		await user.click(trigger());
		await user.type(screen.getByRole('searchbox'), 'OCT');
		expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
			'Octocat',
			'Octavia'
		]);
		await user.clear(screen.getByRole('searchbox'));
		await user.type(screen.getByRole('searchbox'), 'zzz');
		expect(screen.queryAllByRole('option')).toHaveLength(0);
		expect(screen.getByText('Nothing')).toBeInTheDocument();
	});

	it('T-RW-WEB-066 chooses the active option with the arrows and Enter and returns the focus', async () => {
		const { onChange, user } = renderSelect();
		await user.click(trigger());
		await user.keyboard('{ArrowDown}{Enter}');
		expect(onChange).toHaveBeenCalledExactlyOnceWith('hubot');
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
		expect(trigger()).toHaveFocus();
	});

	it('T-RW-WEB-067 closes on Escape, an outside click or leaving it, without choosing, and keeps Escape to itself', async () => {
		const onChange = vi.fn();
		const outerKey = vi.fn();
		const user = userEvent.setup();
		render(
			<div onKeyDown={outerKey}>
				<BaseSelect
					options={OPTIONS}
					value={undefined}
					onChange={onChange}
					label="Who"
					placeholder="Pick one"
					searchLabel="Search"
					emptyText="Nothing"
				/>
			</div>
		);
		await user.click(trigger());
		await user.keyboard('{Escape}');
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
		expect(outerKey).not.toHaveBeenCalled();
		await user.click(trigger());
		await user.click(document.body);
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
		await user.click(trigger());
		await user.tab();
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
		expect(onChange).not.toHaveBeenCalled();
	});

	it('T-RW-WEB-068 does not open while disabled', async () => {
		const { user } = renderSelect({ disabled: true });
		await user.click(trigger());
		trigger().focus();
		await user.keyboard('{Enter}{ArrowDown}');
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
	});
});
