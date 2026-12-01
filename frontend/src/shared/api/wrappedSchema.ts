import { z } from 'zod';
import type { components } from '@/shared/api/schema';
import { repositorySchema } from '@/shared/api/repositorySchema';

export type Wrapped = components['schemas']['Wrapped'];

/**
 * Validates the envelope only (D-21): a highlight's `data` is typed by the generated contract and narrowed by
 * `kind` where it is read, so the cast below is the one place the payload types are taken on trust.
 */
export const wrappedSchema = z
	.object({
		repo: repositorySchema,
		filter: z.object({
			login: z.string().optional(),
			from: z.string().optional(),
			until: z.string().optional()
		}),
		generatedAt: z.string(),
		partial: z.boolean(),
		highlights: z.array(z.object({ kind: z.string(), data: z.unknown() }))
	})
	.transform((wrapped) => wrapped as unknown as Wrapped);
