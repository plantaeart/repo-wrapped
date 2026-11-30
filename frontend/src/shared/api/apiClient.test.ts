import { afterEach, describe, expect, it, vi } from 'vitest';
import { getContributors } from '@/shared/api/getContributors';
import { ProblemError } from '@/shared/api/problemError';
import { clearProviderToken, setProviderToken } from '@/shared/api/providerToken';
import { startWrapped } from '@/shared/api/startWrapped';
import { HttpHeader } from '@/shared/constants/httpHeaders';
import { ErrorCode } from '@/shared/enums/errorCode';

const REPO_URL = 'https://github.com/acme/rocket';
const TOKEN = 'ghp_secret';

const contributors = {
	repo: {
		ref: { provider: 'github', owner: 'acme', name: 'rocket' },
		description: '',
		url: REPO_URL,
		defaultBranch: 'main',
		stars: 3,
		createdAt: '2020-01-01T00:00:00Z'
	},
	contributors: [
		{ id: '1', login: 'ada', displayName: 'Ada', avatarUrl: 'https://a/1', commits: 9 }
	]
};

function stubFetch(response: Response) {
	const fetchMock = vi.fn().mockResolvedValue(response);
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
}

const json = (body: unknown, init?: ResponseInit) => new Response(JSON.stringify(body), init);

async function failureOf(call: Promise<unknown>): Promise<ProblemError> {
	const error = await call.then(
		() => undefined,
		(e: unknown) => e
	);
	expect(error).toBeInstanceOf(ProblemError);
	return error as ProblemError;
}

describe('apiClient', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		clearProviderToken();
	});

	it('T-RW-WEB-005 returns the validated body of a 200 answer', async () => {
		const fetchMock = stubFetch(json(contributors));
		await expect(getContributors(REPO_URL)).resolves.toEqual(contributors);
		expect(fetchMock.mock.calls[0]?.[0]).toBe(
			`/api/v1/repos/contributors?url=${encodeURIComponent(REPO_URL)}`
		);
	});

	it('T-RW-WEB-006 throws a ProblemError with the code and the Retry-After of a problem answer', async () => {
		stubFetch(
			json(
				{
					type: 'about:blank',
					title: 'Rate limited',
					status: 429,
					code: ErrorCode.PROVIDER_RATE_LIMITED
				},
				{
					status: 429,
					headers: { [HttpHeader.RETRY_AFTER]: '30', 'Content-Type': 'application/problem+json' }
				}
			)
		);
		const error = await failureOf(getContributors(REPO_URL));
		expect(error).toMatchObject({
			status: 429,
			code: ErrorCode.PROVIDER_RATE_LIMITED,
			retryAfterSeconds: 30
		});
	});

	it('T-RW-WEB-007 reports client.invalidResponse for a body that is not JSON or misses a field', async () => {
		stubFetch(new Response('<html>', { status: 200 }));
		expect((await failureOf(getContributors(REPO_URL))).code).toBe(
			ErrorCode.CLIENT_INVALID_RESPONSE
		);

		stubFetch(json({ contributors: [] }));
		expect((await failureOf(getContributors(REPO_URL))).code).toBe(
			ErrorCode.CLIENT_INVALID_RESPONSE
		);
	});

	it('T-RW-WEB-008 sends the provider token on the calls that start work only when one is set', async () => {
		const headersOf = async (call: () => Promise<unknown>, answer: Response) => {
			const fetchMock = stubFetch(answer);
			await call();
			return fetchMock.mock.calls[0]?.[1]?.headers;
		};
		const read = () => headersOf(() => getContributors(REPO_URL), json(contributors));
		const start = () =>
			headersOf(() => startWrapped(REPO_URL), json({ id: 'j1' }, { status: 202 }));

		setProviderToken(TOKEN);
		expect(await read()).toMatchObject({ [HttpHeader.PROVIDER_TOKEN]: TOKEN });
		expect(await start()).toMatchObject({ [HttpHeader.PROVIDER_TOKEN]: TOKEN });

		clearProviderToken();
		expect(await read()).not.toHaveProperty(HttpHeader.PROVIDER_TOKEN);
		expect(await start()).not.toHaveProperty(HttpHeader.PROVIDER_TOKEN);
	});
});
