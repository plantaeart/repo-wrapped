const WEB_PROTOCOLS = ['http:', 'https:'];
const MIN_PATH_SEGMENTS = 2;

/** Shape only (a web URL with an owner and a name); the server is the authority on the rest. */
export function looksLikeRepoUrl(value: string): boolean {
	let url: URL;
	try {
		url = new URL(value.trim());
	} catch {
		return false;
	}
	const segments = url.pathname.split('/').filter(Boolean);
	return WEB_PROTOCOLS.includes(url.protocol) && segments.length >= MIN_PATH_SEGMENTS;
}
