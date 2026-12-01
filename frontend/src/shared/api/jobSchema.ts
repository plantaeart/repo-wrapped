import { z } from 'zod';
import { failureSchema } from '@/shared/api/failureSchema';
import { wrappedSchema } from '@/shared/api/wrappedSchema';
import { JobStage } from '@/shared/enums/jobStage';
import { JobStatus } from '@/shared/enums/jobStatus';

export const jobSchema = z.object({
	id: z.string(),
	status: z.enum(JobStatus),
	stage: z.enum(JobStage).optional(),
	count: z.number(),
	total: z.number().default(0),
	result: wrappedSchema.optional(),
	failure: failureSchema.optional(),
	createdAt: z.string()
});
