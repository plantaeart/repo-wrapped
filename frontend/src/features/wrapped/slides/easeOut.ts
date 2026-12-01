import { EASE_OUT_POWER } from '@/shared/constants/story';

/** Fast at first, slowing toward the end: 0 at 0, 1 at 1, never decreasing. */
export const easeOut = (progress: number): number => 1 - (1 - progress) ** EASE_OUT_POWER;
