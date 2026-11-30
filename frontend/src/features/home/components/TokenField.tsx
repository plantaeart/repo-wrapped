import { useState } from 'react';
import styles from '@/features/home/components/TokenField.module.css';
import { clearProviderToken, getProviderToken, setProviderToken } from '@/shared/api/providerToken';
import { AutoComplete, ButtonType, InputType } from '@/shared/constants/htmlAttributes';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The optional provider token: kept in sessionStorage only, rendered as a password, never shown back in the URL or logs. */
export function TokenField({ open }: { open: boolean }) {
	const t = useTranslate();
	const [token, setToken] = useState(() => getProviderToken() ?? '');

	function change(value: string) {
		setToken(value);
		if (value) setProviderToken(value);
		else clearProviderToken();
	}

	return (
		<details className={styles.token} open={open || undefined}>
			<summary>{t('home.token.label')}</summary>
			{open && <p className={styles.required}>{t('home.token.authRequired')}</p>}
			<label>
				{t('home.token.label')}
				<input
					type={InputType.PASSWORD}
					autoComplete={AutoComplete.OFF}
					value={token}
					onChange={(event) => change(event.target.value)}
				/>
			</label>
			<p className={styles.help}>{t('home.token.help')}</p>
			<button type={ButtonType.BUTTON} onClick={() => change('')}>
				{t('home.token.clear')}
			</button>
		</details>
	);
}
