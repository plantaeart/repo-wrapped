const SEPARATORS = /[\s._-]+/;
const MAX_INITIALS = 2;

/** The upper-case first letters of a name's first two words, or its first letter when it is one word. */
export function initialsOf(name: string): string {
	return name
		.split(SEPARATORS)
		.filter(Boolean)
		.slice(0, MAX_INITIALS)
		.map((word) => Array.from(word)[0]?.toUpperCase() ?? '')
		.join('');
}
