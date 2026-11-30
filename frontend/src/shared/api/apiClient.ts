import type { z } from 'zod';
import { ProblemError } from '@/shared/api/problemError';
import { problemSchema } from '@/shared/api/problemSchema';
import { HttpHeader } from '@/shared/constants/httpHeaders';
import { ErrorCode } from '@/shared/enums/errorCode';

/** Status of a ProblemError raised before any answer arrived. */
const NO_STATUS = 0;

function parseRetryAfter(header: string | null): number | undefined {
	const seconds = Number(header);
	return header !== null && Number.isFinite(seconds) ? seconds : undefined;
}

async function readJson(response: Response): Promise<unknown> {
	return response.json().catch(() => undefined);
}

async function problemFrom(response: Response): Promise<ProblemError> {
	const retryAfter = parseRetryAfter(response.headers.get(HttpHeader.RETRY_AFTER));
	const problem = problemSchema.safeParse(await readJson(response));
	return new ProblemError(
		response.status,
		problem.success ? problem.data.code : ErrorCode.CLIENT_INVALID_RESPONSE,
		retryAfter
	);
}

/** Sends the request; a network failure or a non-2xx answer throws a ProblemError. */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
	let response: Response;
	try {
		response = await fetch(path, init);
	} catch {
		throw new ProblemError(NO_STATUS, ErrorCode.CLIENT_NETWORK);
	}
	if (!response.ok) throw await problemFrom(response);
	return response;
}

/** Sends the request and returns the JSON body validated by `schema`. */
export async function apiRequest<T>(
	path: string,
	schema: z.ZodType<T>,
	init?: RequestInit
): Promise<T> {
	const response = await apiFetch(path, init);
	const body = schema.safeParse(await readJson(response));
	if (!body.success) throw new ProblemError(response.status, ErrorCode.CLIENT_INVALID_RESPONSE);
	return body.data;
}
