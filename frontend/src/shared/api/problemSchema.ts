import { z } from 'zod';
import { ErrorCode } from '@/shared/enums/errorCode';

export const problemSchema = z.object({ code: z.enum(ErrorCode) });
