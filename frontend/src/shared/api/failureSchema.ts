import { z } from 'zod';
import { ErrorCode } from '@/shared/enums/errorCode';

export const failureSchema = z.object({ code: z.enum(ErrorCode), message: z.string() });
