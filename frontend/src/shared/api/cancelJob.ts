import { apiFetch } from '@/shared/api/apiClient';
import { jobPath } from '@/shared/constants/apiPaths';
import { HttpMethod } from '@/shared/enums/httpMethod';

export async function cancelJob(id: string): Promise<void> {
	await apiFetch(jobPath(id), { method: HttpMethod.DELETE });
}
