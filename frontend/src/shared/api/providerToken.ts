import { HttpHeader } from '@/shared/constants/httpHeaders';

const STORAGE_KEY = 'repoWrapped.providerToken';

export function getProviderToken(storage: Storage = sessionStorage): string | null {
	return storage.getItem(STORAGE_KEY);
}

export function setProviderToken(token: string, storage: Storage = sessionStorage): void {
	storage.setItem(STORAGE_KEY, token);
}

export function clearProviderToken(storage: Storage = sessionStorage): void {
	storage.removeItem(STORAGE_KEY);
}

/** The provider token header for the calls that start work; empty when no token is set. */
export function providerTokenHeaders(): Record<string, string> {
	const token = getProviderToken();
	return token ? { [HttpHeader.PROVIDER_TOKEN]: token } : {};
}
