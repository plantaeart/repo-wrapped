import { apiRequest } from '@/shared/api/apiClient';
import { providerTokenHeaders } from '@/shared/api/providerToken';
import type { WrappedPeriod } from '@/shared/api/wrappedPeriod';
import { startWrappedResponseSchema } from '@/shared/api/startWrappedResponseSchema';
import { ApiPath } from '@/shared/constants/apiPaths';
import { HttpHeader, JSON_MEDIA_TYPE } from '@/shared/constants/httpHeaders';
import { HttpMethod } from '@/shared/enums/httpMethod';

/** Starts a Wrapped job; an empty or missing `login` means the whole repository, a missing bound of `period` an open end. */
export function startWrapped(repoUrl: string, login?: string, period: WrappedPeriod = {}) {
	return apiRequest(ApiPath.WRAPPED, startWrappedResponseSchema, {
		method: HttpMethod.POST,
		headers: { [HttpHeader.CONTENT_TYPE]: JSON_MEDIA_TYPE, ...providerTokenHeaders() },
		body: JSON.stringify({ url: repoUrl, ...(login ? { login } : {}), ...period })
	});
}
