import { useState } from 'react';
import styles from '@/features/home/components/TokenModal.module.css';
import { clearProviderToken, getProviderToken, setProviderToken } from '@/shared/api/providerToken';
import { AutoComplete, InputType } from '@/shared/constants/htmlAttributes';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BaseButton } from '@/shared/ui/base/BaseButton';
import { BaseButtonVariant } from '@/shared/ui/base/baseButtonVariant';
import { BaseInput } from '@/shared/ui/base/BaseInput';
import { BaseModal } from '@/shared/ui/base/BaseModal';

/** The optional provider token: kept in sessionStorage only, rendered as a password, never shown back in the URL or logs. */
export function TokenModal({
	open,
	authRequired,
	onClose
}: {
	open: boolean;
	authRequired: boolean;
	onClose: () => void;
}) {
	const t = useTranslate();
	const [token, setToken] = useState(() => getProviderToken() ?? '');

	function change(value: string) {
		setToken(value);
		if (value) setProviderToken(value);
		else clearProviderToken();
	}

	return (
		<BaseModal
			open={open}
			title={t('home.token.title')}
			closeLabel={t('home.token.close')}
			onClose={onClose}
		>
			{authRequired && <p className={styles.required}>{t('home.token.authRequired')}</p>}
			<BaseInput
				label={t('home.token.label')}
				type={InputType.PASSWORD}
				autoComplete={AutoComplete.OFF}
				value={token}
				hint={t('home.token.help')}
				onChange={change}
			/>
			<BaseButton variant={BaseButtonVariant.GHOST} onClick={() => change('')}>
				{t('home.token.clear')}
			</BaseButton>
		</BaseModal>
	);
}
