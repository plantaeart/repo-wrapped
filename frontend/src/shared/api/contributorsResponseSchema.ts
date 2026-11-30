import { z } from 'zod';
import { repositorySchema } from '@/shared/api/repositorySchema';

export const contributorsResponseSchema = z.object({
	repo: repositorySchema,
	contributors: z.array(
		z.object({
			id: z.string(),
			login: z.string(),
			displayName: z.string(),
			avatarUrl: z.string(),
			commits: z.number()
		})
	)
});
export type ContributorsResponse = z.infer<typeof contributorsResponseSchema>;
