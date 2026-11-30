import { z } from 'zod';

export const repositorySchema = z.object({
	ref: z.object({ provider: z.string(), owner: z.string(), name: z.string() }),
	description: z.string(),
	url: z.string(),
	defaultBranch: z.string(),
	stars: z.number(),
	createdAt: z.string()
});
