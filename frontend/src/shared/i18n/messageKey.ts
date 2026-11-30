import type { messages } from '@/shared/i18n/messages';

/** Dot-paths of the catalogue's texts, e.g. `home.title`; `T` is the subtree walked by the recursion. */
export type MessageKey<T = typeof messages> = {
	[K in keyof T & string]: T[K] extends string ? K : `${K}.${MessageKey<T[K]>}`;
}[keyof T & string];
