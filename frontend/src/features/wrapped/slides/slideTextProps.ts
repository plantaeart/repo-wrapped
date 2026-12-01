import type { RecapEntry } from '@/features/wrapped/slides/recapEntry';
import type { SlideContext } from '@/features/wrapped/slides/slideContext';

/** What every slide text receives: its data, the Wrapped's context and the recap (only the outro reads it). */
export type SlideTextProps<D> = { data: D; context: SlideContext; recap: readonly RecapEntry[] };
