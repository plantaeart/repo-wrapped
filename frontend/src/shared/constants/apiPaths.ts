const API_PREFIX = '/api/v1';

export const ApiPath = {
	CONTRIBUTORS: `${API_PREFIX}/repos/contributors`,
	WRAPPED: `${API_PREFIX}/wrapped`
} as const;

export const QueryParam = { URL: 'url', LIMIT: 'limit' } as const;

export function jobPath(id: string): string {
	return `${ApiPath.WRAPPED}/${encodeURIComponent(id)}`;
}

export function jobEventsPath(id: string): string {
	return `${jobPath(id)}/events`;
}
