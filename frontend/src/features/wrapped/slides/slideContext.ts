import type { Wrapped } from '@/shared/api/wrappedSchema';

/** What a slide knows besides its own highlight: the repository and the contributor the Wrapped is for, if any. */
export type SlideContext = { repo: Wrapped['repo']; login: string | undefined };
