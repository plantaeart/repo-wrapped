import { INITIALS_MAX } from '@/shared/constants/story';

/** The first letters of the first words of a name, upper case: `Ada Lovelace` is `AL`, `ada` is `A`. */
export const initialsOf = (name: string): string =>
	name
		.split(/[\s._-]+/)
		.filter(Boolean)
		.slice(0, INITIALS_MAX)
		.map((word) => [...word][0] ?? '')
		.join('')
		.toUpperCase();
