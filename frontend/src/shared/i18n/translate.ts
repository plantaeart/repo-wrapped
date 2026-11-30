import type { MessageKey } from '@/shared/i18n/messageKey';
import { messages } from '@/shared/i18n/messages';

const PLACEHOLDER = /\{(\w+)\}/g;
const KEY_SEPARATOR = '.';

function lookup(key: MessageKey): string {
	let node: unknown = messages;
	for (const part of key.split(KEY_SEPARATOR)) node = (node as Record<string, unknown>)[part];
	return node as string;
}

/** The English text of `key`, with each `{name}` replaced by `params.name`. */
export function t(key: MessageKey, params?: Readonly<Record<string, string | number>>): string {
	return lookup(key).replace(PLACEHOLDER, (match, name: string) => String(params?.[name] ?? match));
}
