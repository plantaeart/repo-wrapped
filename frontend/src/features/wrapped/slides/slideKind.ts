import { HighlightKind } from '@/shared/enums/highlightKind';

/** Every slide of the story: the highlights between an intro and an outro. */
export const SlideKind = { INTRO: 'intro', ...HighlightKind, OUTRO: 'outro' } as const;
export type SlideKind = (typeof SlideKind)[keyof typeof SlideKind];
