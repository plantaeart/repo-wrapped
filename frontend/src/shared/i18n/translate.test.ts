import { describe, expect, it } from 'vitest';
import { messages } from '@/shared/i18n/messages';
import { t } from '@/shared/i18n/translate';

describe('t', () => {
	it('T-RW-WEB-004 returns the catalogue text and rejects an unknown key at compile time', () => {
		expect(t('home.title')).toBe(messages.home.title);
		expect(t('wrapped.title', { id: 'abc' })).toBe('Wrapped abc');
		// @ts-expect-error the key is not in the catalogue
		expect(() => t('home.missing')).toThrow();
	});
});
