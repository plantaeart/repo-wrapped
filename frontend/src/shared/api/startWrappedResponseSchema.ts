import { z } from 'zod';

export const startWrappedResponseSchema = z.object({ id: z.string() });
