/** Space-separated tokens (class names, id references), skipping the empty ones. */
export function joinTokens(...tokens: (string | false | undefined)[]): string {
	return tokens.filter(Boolean).join(' ');
}
