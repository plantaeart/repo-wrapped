import { apiRequest } from '@/shared/api/apiClient';
import { jobSchema } from '@/shared/api/jobSchema';
import { jobPath } from '@/shared/constants/apiPaths';

export function getJob(id: string) {
	return apiRequest(jobPath(id), jobSchema);
}
