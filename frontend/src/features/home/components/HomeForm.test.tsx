import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomeForm } from '@/features/home/components/HomeForm';
import { messages } from '@/shared/i18n/messages';
import { contributorsFixture, json, REPO_URL } from '@/test_support/contributorsFixture';
import { renderWithProviders } from '@/test_support/renderWithProviders';

function stubFetch(...responses: Array<Response | Promise<Response>>) {
	const fetchMock = vi.fn();
	for (const response of responses) fetchMock.mockResolvedValueOnce(response);
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
}

async function submit(url: string) {
	const user = userEvent.setup();
	const field = screen.getByLabelText(messages.home.urlLabel);
	await user.clear(field);
	await user.type(field, url);
	await user.click(screen.getByRole('button', { name: messages.home.submit }));
}

describe('HomeForm', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('T-RW-WEB-015 flags an empty or implausible URL and sends no request', async () => {
		const fetchMock = stubFetch();
		renderWithProviders(<HomeForm />);
		const user = userEvent.setup();
		await user.click(screen.getByRole('button', { name: messages.home.submit }));
		expect(screen.getByText(messages.home.invalidUrl)).toBeInTheDocument();
		await submit('hello');
		expect(screen.getByText(messages.home.invalidUrl)).toBeInTheDocument();
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('T-RW-WEB-016 disables the button and shows the loading label while pending', async () => {
		stubFetch(new Promise<Response>(() => undefined));
		renderWithProviders(<HomeForm />);
		await submit(REPO_URL);
		expect(await screen.findByRole('button', { name: messages.home.loading })).toBeDisabled();
	});

	it('T-RW-WEB-017 shows the message of each problem and keeps the URL', async () => {
		stubFetch(
			json({ code: 'repo.notFound' }, { status: 404 }),
			json({ code: 'provider.rateLimited' }, { status: 429, headers: { 'Retry-After': '30' } })
		);
		renderWithProviders(<HomeForm />);
		await submit(REPO_URL);
		expect(await screen.findByText(messages.problem.repo.notFound)).toBeInTheDocument();
		await submit(REPO_URL);
		expect(
			await screen.findByText(`${messages.problem.provider.rateLimited} Retry in 30 s.`)
		).toBeInTheDocument();
		expect(screen.getByLabelText(messages.home.urlLabel)).toHaveValue(REPO_URL);
	});

	it('T-RW-WEB-018 shows the repository name and the picker once loaded', async () => {
		stubFetch(json(contributorsFixture));
		renderWithProviders(<HomeForm />);
		await submit(REPO_URL);
		expect(await screen.findByText('acme/rocket')).toBeInTheDocument();
		expect(screen.getByRole('radiogroup')).toBeInTheDocument();
	});

	it('T-RW-WEB-055 resets the choice to the whole repository for a new repository', async () => {
		stubFetch(json(contributorsFixture), json(contributorsFixture));
		renderWithProviders(<HomeForm />);
		await submit(REPO_URL);
		await userEvent.setup().click(await screen.findByRole('radio', { name: /octocat/ }));
		await submit(`${REPO_URL}-2`);
		await waitFor(() =>
			expect(screen.getByRole('radio', { name: messages.home.global })).toBeChecked()
		);
	});

	it('T-RW-WEB-026 shows the token field with its help when the provider needs auth', async () => {
		stubFetch(json({ code: 'provider.authRequired' }, { status: 401 }));
		renderWithProviders(<HomeForm />);
		await submit(REPO_URL);
		await waitFor(() => expect(screen.getByLabelText(messages.home.token.label)).toBeVisible());
		expect(screen.getByText(messages.home.token.help)).toBeVisible();
	});
});
