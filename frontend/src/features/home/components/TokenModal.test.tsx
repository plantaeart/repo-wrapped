import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TokenModal } from '@/features/home/components/TokenModal';
import { getContributors } from '@/shared/api/getContributors';
import { clearProviderToken, getProviderToken } from '@/shared/api/providerToken';
import { HttpHeader } from '@/shared/constants/httpHeaders';
import { messages } from '@/shared/i18n/messages';
import { contributorsFixture, json, REPO_URL } from '@/test_support/contributorsFixture';

const TOKEN = 'ghp_secret';

function stubFetch() {
	const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(json(contributorsFixture)));
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
}

const headersOfCall = (fetchMock: ReturnType<typeof stubFetch>, call: number) =>
	fetchMock.mock.calls[call]?.[1].headers;

const mount = (authRequired = false) =>
	render(<TokenModal open authRequired={authRequired} onValidate={() => {}} onClose={() => {}} />);

describe('TokenModal', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		clearProviderToken();
	});

	it('T-RW-WEB-024 keeps the token in sessionStorage and sends it with the next call', async () => {
		const fetchMock = stubFetch();
		mount();
		await userEvent.setup().type(screen.getByLabelText(messages.home.token.label), TOKEN);
		expect(sessionStorage.getItem('repoWrapped.providerToken')).toBe(TOKEN);
		await getContributors(REPO_URL);
		expect(headersOfCall(fetchMock, 0)).toMatchObject({ [HttpHeader.PROVIDER_TOKEN]: TOKEN });
	});

	it('T-RW-WEB-025 empties the storage on Clear and stops sending the header', async () => {
		const fetchMock = stubFetch();
		mount();
		const user = userEvent.setup();
		await user.type(screen.getByLabelText(messages.home.token.label), TOKEN);
		await user.click(screen.getByRole('button', { name: messages.home.token.clear }));
		expect(getProviderToken()).toBeNull();
		await getContributors(REPO_URL);
		expect(headersOfCall(fetchMock, 0)).not.toHaveProperty(HttpHeader.PROVIDER_TOKEN);
	});

	it('T-RW-WEB-026 shows the explanation and the help text when the provider needs auth', () => {
		mount(true);
		expect(screen.getByText(messages.home.token.authRequired)).toBeVisible();
		expect(screen.getByText(messages.home.token.help)).toBeVisible();
	});

	it('T-RW-WEB-027 renders a password input and never touches localStorage', async () => {
		mount();
		const input = screen.getByLabelText(messages.home.token.label);
		await userEvent.setup().type(input, TOKEN);
		expect(input).toHaveAttribute('type', 'password');
		expect(localStorage.length).toBe(0);
	});

	it('T-RW-WEB-095 masks the token until the show button is pressed and masks it again on the next press', async () => {
		mount();
		const user = userEvent.setup();
		const input = screen.getByLabelText(messages.home.token.label);
		expect(input).toHaveAttribute('type', 'password');
		await user.click(screen.getByRole('button', { name: messages.home.token.show }));
		expect(input).toHaveAttribute('type', 'text');
		const hide = screen.getByRole('button', { name: messages.home.token.hide });
		expect(hide).toHaveAttribute('aria-pressed', 'true');
		await user.click(hide);
		expect(input).toHaveAttribute('type', 'password');
	});
});
