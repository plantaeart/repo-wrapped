import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TokenField } from '@/features/home/components/TokenField';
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

describe('TokenField', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		clearProviderToken();
	});

	it('T-RW-WEB-024 keeps the token in sessionStorage and sends it with the next call', async () => {
		const fetchMock = stubFetch();
		render(<TokenField open />);
		await userEvent.setup().type(screen.getByLabelText(messages.home.token.label), TOKEN);
		expect(sessionStorage.getItem('repoWrapped.providerToken')).toBe(TOKEN);
		await getContributors(REPO_URL);
		expect(headersOfCall(fetchMock, 0)).toMatchObject({ [HttpHeader.PROVIDER_TOKEN]: TOKEN });
	});

	it('T-RW-WEB-025 empties the storage on Clear and stops sending the header', async () => {
		const fetchMock = stubFetch();
		render(<TokenField open />);
		const user = userEvent.setup();
		await user.type(screen.getByLabelText(messages.home.token.label), TOKEN);
		await user.click(screen.getByRole('button', { name: messages.home.token.clear }));
		expect(getProviderToken()).toBeNull();
		await getContributors(REPO_URL);
		expect(headersOfCall(fetchMock, 0)).not.toHaveProperty(HttpHeader.PROVIDER_TOKEN);
	});

	it('T-RW-WEB-027 renders a password input and never touches localStorage', async () => {
		render(<TokenField open />);
		const input = screen.getByLabelText(messages.home.token.label);
		await userEvent.setup().type(input, TOKEN);
		expect(input).toHaveAttribute('type', 'password');
		expect(localStorage.length).toBe(0);
	});
});
