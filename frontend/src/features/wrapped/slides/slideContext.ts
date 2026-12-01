import type { Wrapped } from '@/shared/api/wrappedSchema';

/** What a slide knows besides its own highlight: the repository, the contributor and the period the Wrapped is for, if any. */
export type SlideContext = {
	repo: Wrapped['repo'];
	login: string | undefined;
	/** The localized period of the Wrapped, absent for all time. */
	period: string | undefined;
};
