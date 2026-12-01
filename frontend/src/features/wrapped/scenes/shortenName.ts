const ELLIPSIS = '…';

/** The name cut to at most `maxChars` characters, ending with an ellipsis when it was longer. */
export function shortenName(name: string, maxChars: number): string {
	const chars = Array.from(name);
	return chars.length <= maxChars ? name : chars.slice(0, maxChars - 1).join('') + ELLIPSIS;
}
