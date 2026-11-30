import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ContributorPicker } from '@/features/home/components/ContributorPicker';
import { messages } from '@/shared/i18n/messages';
import { contributorsFixture, REPO_URL } from '@/test_support/contributorsFixture';
import { testWrapper } from '@/test_support/renderWithProviders';

const mount = () =>
	render(<ContributorPicker repoUrl={REPO_URL} contributors={contributorsFixture.contributors} />, {
		wrapper: testWrapper
	});

describe('ContributorPicker', () => {
	afterEach(cleanup);

	it('T-RW-WEB-019 selects the whole-repository option first', () => {
		mount();
		expect(screen.getByRole('radio', { name: messages.home.global })).toBeChecked();
	});

	it('T-RW-WEB-020 keeps only the contributors matching the search, ignoring case', async () => {
		mount();
		await userEvent.setup().type(screen.getByLabelText(messages.home.searchLabel), 'OCT');
		expect(screen.getByRole('radio', { name: /octocat/ })).toBeInTheDocument();
		expect(screen.getByRole('radio', { name: /octavia/ })).toBeInTheDocument();
		expect(screen.queryByRole('radio', { name: /ada/ })).not.toBeInTheDocument();
	});
});
