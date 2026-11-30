import { apiRequest } from '@/shared/api/apiClient';
import { contributorsResponseSchema } from '@/shared/api/contributorsResponseSchema';
import { providerTokenHeaders } from '@/shared/api/providerToken';
import { ApiPath, QueryParam } from '@/shared/constants/apiPaths';

export function getContributors(repoUrl: string, limit?: number) {
	const query = new URLSearchParams({ [QueryParam.URL]: repoUrl });
	if (limit !== undefined) query.set(QueryParam.LIMIT, String(limit));
	return apiRequest(`${ApiPath.CONTRIBUTORS}?${query}`, contributorsResponseSchema, {
		headers: providerTokenHeaders()
	});
}
