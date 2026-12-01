import type { components } from '@/shared/api/schema';

export const ErrorCode = {
	ROUTE_NOT_FOUND: 'route.notFound',
	ROUTE_METHOD_NOT_ALLOWED: 'route.methodNotAllowed',
	SERVER_INTERNAL: 'server.internal',
	REPO_URL_INVALID: 'repo.url.invalid',
	REPO_URL_UNSUPPORTED: 'repo.url.unsupported',
	REPO_NOT_FOUND: 'repo.notFound',
	PROVIDER_AUTH_REQUIRED: 'provider.authRequired',
	PROVIDER_RATE_LIMITED: 'provider.rateLimited',
	PROVIDER_UNAVAILABLE: 'provider.unavailable',
	REQUEST_INVALID_BODY: 'request.invalidBody',
	REQUEST_TOO_LARGE: 'request.tooLarge',
	REQUEST_INVALID_LOGIN: 'request.invalidLogin',
	REQUEST_INVALID_PERIOD: 'request.invalidPeriod',
	CONTRIBUTOR_NOT_FOUND: 'contributor.notFound',
	WRAPPED_EMPTY: 'wrapped.empty',
	JOB_NOT_FOUND: 'job.notFound',
	JOB_CAPACITY: 'job.capacity',
	/** Client-only: the answer is not what the contract promises. */
	CLIENT_INVALID_RESPONSE: 'client.invalidResponse',
	/** Client-only: the server could not be reached. */
	CLIENT_NETWORK: 'client.network',
	/** Client-only: the job was cancelled; the stream carries no failure for it. */
	CLIENT_CANCELLED: 'client.cancelled'
} as const satisfies Record<string, components['schemas']['ErrorCode'] | `client.${string}`>;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
