import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RepoSearchBar } from '@/features/home/components/RepoSearchBar';
import { clearProviderToken } from '@/shared/api/providerToken';
import { HttpHeader } from '@/shared/constants/httpHeaders';
import { messages } from '@/shared/i18n/messages';
import { contributorsFixture, json, REPO_URL } from '@/test_support/contributorsFixture';
import { renderWithProviders } from '@/test_support/renderWithProviders';

function stubFetch(...responses: Array<Response | Promise<Response>>) {
	const fetchMock = vi.fn();
	for (const response of responses) fetchMock.mockResolvedValueOnce(response);
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
}

const load = () => screen.getByRole('button', { name: messages.home.submit });
const select = () =>
	screen.getByRole('button', { name: new RegExp(messages.home.contributorLabel) });
const periodSelect = () =>
	screen.getByRole('button', { name: new RegExp(messages.home.period.label) });
const wrapIt = () => screen.getByRole('button', { name: messages.home.start });

async function submit(url: string) {
	const user = userEvent.setup();
	const field = screen.getByLabelText(messages.home.urlLabel);
	await user.clear(field);
	await user.type(field, url);
	await user.click(load());
}

describe('RepoSearchBar', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('T-RW-WEB-015 flags an empty or implausible URL and sends no request', async () => {
		const fetchMock = stubFetch();
		renderWithProviders(<RepoSearchBar />);
		await userEvent.setup().click(load());
		expect(screen.getByText(messages.home.invalidUrl)).toBeInTheDocument();
		await submit('hello');
		expect(screen.getByText(messages.home.invalidUrl)).toBeInTheDocument();
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('T-RW-WEB-016 disables the button and shows the loading label while pending', async () => {
		stubFetch(new Promise<Response>(() => undefined));
		renderWithProviders(<RepoSearchBar />);
		await submit(REPO_URL);
		expect(await screen.findByRole('button', { name: messages.home.loading })).toBeDisabled();
	});

	it('T-RW-WEB-017 shows the message of each problem and keeps the URL', async () => {
		stubFetch(
			json({ code: 'repo.notFound' }, { status: 404 }),
			json({ code: 'provider.rateLimited' }, { status: 429, headers: { 'Retry-After': '30' } })
		);
		renderWithProviders(<RepoSearchBar />);
		await submit(REPO_URL);
		expect(await screen.findByText(messages.problem.repo.notFound)).toBeInTheDocument();
		await submit(REPO_URL);
		expect(
			await screen.findByText(`${messages.problem.provider.rateLimited} Retry in 30 s.`)
		).toBeInTheDocument();
		expect(screen.getByLabelText(messages.home.urlLabel)).toHaveValue(REPO_URL);
	});

	it('T-RW-WEB-018 shows the repository name and enables the contributor select once loaded', async () => {
		stubFetch(json(contributorsFixture));
		renderWithProviders(<RepoSearchBar />);
		await submit(REPO_URL);
		expect(await screen.findByText('acme/rocket')).toBeInTheDocument();
		expect(select()).toBeEnabled();
	});

	it('T-RW-WEB-055 resets the choice to the whole repository for a new repository', async () => {
		stubFetch(json(contributorsFixture), json(contributorsFixture));
		renderWithProviders(<RepoSearchBar />);
		const user = userEvent.setup();
		await submit(REPO_URL);
		await waitFor(() => expect(select()).toBeEnabled());
		await user.click(select());
		await user.click(await screen.findByRole('option', { name: /octocat/ }));
		expect(select()).toHaveTextContent('octocat');
		await submit(`${REPO_URL}-2`);
		await waitFor(() => expect(select()).toHaveTextContent(messages.home.global));
	});

	it('T-RW-WEB-213 sends the chosen period with the job and resets it for a new repository', async () => {
		const fetchMock = stubFetch(
			json(contributorsFixture),
			json({ id: 'job1' }, { status: 202 }),
			json(contributorsFixture)
		);
		renderWithProviders(<RepoSearchBar />);
		const user = userEvent.setup();
		const period = () =>
			screen.getByRole('button', { name: new RegExp(messages.home.period.label) });
		await submit(REPO_URL);
		await waitFor(() => expect(wrapIt()).toBeEnabled());
		await user.click(period());
		await user.click(screen.getByRole('option', { name: messages.home.period.custom }));
		await user.type(screen.getByLabelText(messages.home.period.from), '2024-01-05');
		await user.type(screen.getByLabelText(messages.home.period.to), '2024-03-01');
		await user.click(wrapIt());
		await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
		expect(JSON.parse(fetchMock.mock.calls[1]?.[1].body)).toEqual({
			url: REPO_URL,
			from: '2024-01-05',
			to: '2024-03-01'
		});
		await submit(`${REPO_URL}-2`);
		await waitFor(() => expect(period()).toHaveTextContent(messages.home.period.all));
	});

	it('T-RW-WEB-214 flags a start after the end and disables Wrap it', async () => {
		stubFetch(json(contributorsFixture));
		renderWithProviders(<RepoSearchBar />);
		const user = userEvent.setup();
		await submit(REPO_URL);
		await waitFor(() => expect(wrapIt()).toBeEnabled());
		await user.click(screen.getByRole('button', { name: new RegExp(messages.home.period.label) }));
		await user.click(screen.getByRole('option', { name: messages.home.period.custom }));
		await user.type(screen.getByLabelText(messages.home.period.from), '2024-03-01');
		await user.type(screen.getByLabelText(messages.home.period.to), '2024-01-05');
		expect(screen.getByText(messages.home.period.invalid)).toBeInTheDocument();
		expect(wrapIt()).toBeDisabled();
	});

	it('T-RW-WEB-082 disables the contributor select and the Wrap it button until contributors load', () => {
		renderWithProviders(<RepoSearchBar />);
		expect(select()).toBeDisabled();
		expect(wrapIt()).toBeDisabled();
	});

	it('T-RW-WEB-083 enables the select on the whole repository and the Wrap it button once loaded', async () => {
		stubFetch(json(contributorsFixture));
		renderWithProviders(<RepoSearchBar />);
		await submit(REPO_URL);
		await waitFor(() => expect(wrapIt()).toBeEnabled());
		expect(select()).toBeEnabled();
		expect(select()).toHaveTextContent(messages.home.global);
		expect(screen.getByText('acme/rocket')).toBeInTheDocument();
	});

	it('T-RW-WEB-084 disables Wrap it while the field holds a URL that is not the loaded one', async () => {
		stubFetch(json(contributorsFixture), json(contributorsFixture));
		renderWithProviders(<RepoSearchBar />);
		await submit(REPO_URL);
		await waitFor(() => expect(wrapIt()).toBeEnabled());
		await userEvent.setup().type(screen.getByLabelText(messages.home.urlLabel), '-2');
		expect(wrapIt()).toBeDisabled();
		await userEvent.setup().click(load());
		await waitFor(() => expect(wrapIt()).toBeEnabled());
	});

	it('T-RW-WEB-085 opens the token modal from the key button and gives the focus back on close', async () => {
		renderWithProviders(<RepoSearchBar />);
		const user = userEvent.setup();
		const key = screen.getByRole('button', { name: messages.home.token.open });
		await user.click(key);
		expect(screen.getByRole('dialog', { name: messages.home.token.title })).toBeVisible();
		expect(screen.getByLabelText(messages.home.token.label)).toBeInTheDocument();
		await user.keyboard('{Escape}');
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(key).toHaveFocus();
	});

	it('T-RW-WEB-086 opens the token modal by itself when the provider needs a token', async () => {
		stubFetch(json({ code: 'provider.authRequired' }, { status: 401 }));
		renderWithProviders(<RepoSearchBar />);
		await submit(REPO_URL);
		expect(await screen.findByRole('dialog', { name: messages.home.token.title })).toBeVisible();
		expect(screen.getByText(messages.home.token.authRequired)).toBeVisible();
		await userEvent.setup().keyboard('{Escape}');
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('T-RW-WEB-096 closes the token modal on Validate and loads the contributors again with the token', async () => {
		const fetchMock = stubFetch(json(contributorsFixture), json(contributorsFixture));
		renderWithProviders(<RepoSearchBar />);
		await submit(REPO_URL);
		const user = userEvent.setup();
		await user.click(await screen.findByRole('button', { name: messages.home.token.open }));
		await user.type(screen.getByLabelText(messages.home.token.label), 'ghp_secret');
		await user.click(screen.getByRole('button', { name: messages.home.token.validate }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
		expect(fetchMock.mock.calls[1]?.[1].headers).toMatchObject({
			[HttpHeader.PROVIDER_TOKEN]: 'ghp_secret'
		});
		clearProviderToken();
	});

	it('T-RW-WEB-111 shows the repository name in the panel and not its description', async () => {
		stubFetch(json(contributorsFixture));
		renderWithProviders(<RepoSearchBar />);
		await submit(REPO_URL);
		expect(await screen.findByText('acme/rocket')).toBeInTheDocument();
		expect(screen.queryByText(contributorsFixture.repo.description)).not.toBeInTheDocument();
	});

	it('T-RW-WEB-220 keeps the period control disabled until contributors load', async () => {
		stubFetch(json(contributorsFixture));
		renderWithProviders(<RepoSearchBar />);
		expect(periodSelect()).toBeDisabled();
		await userEvent.setup().click(periodSelect());
		expect(screen.queryByRole('option')).not.toBeInTheDocument();
		await submit(REPO_URL);
		await waitFor(() => expect(periodSelect()).toBeEnabled());
	});

	it('T-RW-WEB-221 disables the period control while another repository loads', async () => {
		stubFetch(json(contributorsFixture), new Promise<Response>(() => undefined));
		renderWithProviders(<RepoSearchBar />);
		const user = userEvent.setup();
		await submit(REPO_URL);
		await waitFor(() => expect(periodSelect()).toBeEnabled());
		await user.click(periodSelect());
		await user.click(screen.getByRole('option', { name: messages.home.period.custom }));
		expect(screen.getByLabelText(messages.home.period.from)).toBeEnabled();
		await submit(`${REPO_URL}-2`);
		await waitFor(() => expect(periodSelect()).toBeDisabled());
		expect(periodSelect()).toHaveTextContent(messages.home.period.all);
		await user.click(periodSelect());
		expect(screen.queryByRole('option')).not.toBeInTheDocument();
	});
});
