import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ContributorSelect, GLOBAL_LOGIN } from '@/features/home/components/ContributorSelect';
import { messages } from '@/shared/i18n/messages';
import { contributorsFixture } from '@/test_support/contributorsFixture';

const mount = () =>
	render(
		<ContributorSelect
			contributors={contributorsFixture.contributors}
			login={GLOBAL_LOGIN}
			onChange={() => {}}
		/>
	);

describe('ContributorSelect', () => {
	afterEach(cleanup);

	it('T-RW-WEB-019 selects the whole-repository option first', async () => {
		mount();
		const trigger = screen.getByRole('button', {
			name: new RegExp(messages.home.contributorLabel)
		});
		expect(trigger).toHaveTextContent(messages.home.global);
		await userEvent.setup().click(trigger);
		expect(screen.getByRole('option', { name: messages.home.global })).toHaveAttribute(
			'aria-selected',
			'true'
		);
	});

	it('T-RW-WEB-020 keeps only the contributors matching the search, ignoring case', async () => {
		mount();
		const user = userEvent.setup();
		await user.click(
			screen.getByRole('button', { name: new RegExp(messages.home.contributorLabel) })
		);
		await user.type(screen.getByLabelText(messages.home.searchLabel), 'OCT');
		expect(screen.getByRole('option', { name: /octocat/ })).toBeInTheDocument();
		expect(screen.getByRole('option', { name: /octavia/ })).toBeInTheDocument();
		expect(screen.queryByRole('option', { name: /ada/ })).not.toBeInTheDocument();
	});
});
