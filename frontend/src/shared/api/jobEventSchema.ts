import { z } from 'zod';
import { failureSchema } from '@/shared/api/failureSchema';
import { wrappedSchema } from '@/shared/api/wrappedSchema';
import { JobEventType } from '@/shared/enums/jobEventType';
import { JobStage } from '@/shared/enums/jobStage';

export const jobEventSchema = z.object({
	seq: z.number(),
	type: z.enum(JobEventType),
	stage: z.enum(JobStage).optional(),
	count: z.number().optional(),
	total: z.number().default(0),
	result: wrappedSchema.optional(),
	failure: failureSchema.optional()
});
