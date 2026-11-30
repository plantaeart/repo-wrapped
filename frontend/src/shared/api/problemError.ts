import type { ErrorCode } from '@/shared/enums/errorCode';

/** An API failure: the HTTP status (0 when the server was unreachable), the stable code, the retry delay if given. */
export class ProblemError extends Error {
	readonly status: number;
	readonly code: ErrorCode;
	readonly retryAfterSeconds: number | undefined;

	constructor(status: number, code: ErrorCode, retryAfterSeconds?: number) {
		super(code);
		this.name = 'ProblemError';
		this.status = status;
		this.code = code;
		this.retryAfterSeconds = retryAfterSeconds;
	}
}
