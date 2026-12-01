import type { Highlight } from '@/shared/api/highlight';
import type { HighlightKind } from '@/shared/enums/highlightKind';

/** The data type of the highlight of kind `K`, from the generated contract. */
export type HighlightData<K extends HighlightKind> = Extract<Highlight, { kind: K }>['data'];
