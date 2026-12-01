import { useState } from 'react';
import styles from '@/features/home/components/TokenModal.module.css';
import { clearProviderToken, getProviderToken, setProviderToken } from '@/shared/api/providerToken';
import { AutoComplete, InputType } from '@/shared/constants/htmlAttributes';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BaseButton } from '@/shared/ui/base/BaseButton';
import { BaseButtonVariant } from '@/shared/ui/base/baseButtonVariant';
import { BaseIcon } from '@/shared/ui/base/BaseIcon';
import { BaseInput } from '@/shared/ui/base/BaseInput';
import { BaseModal } from '@/shared/ui/base/BaseModal';
import { IconName } from '@/shared/ui/base/iconName';

/** The optional provider token: kept in sessionStorage only, masked unless the user reveals it, never shown back in the URL or logs. Validate hands over to the parent, which reloads with it. */
export function TokenModal({
	open,
	authRequired,
	onValidate,
	onClose
}: {
	open: boolean;
	authRequired: boolean;
	onValidate: () => void;
	onClose: () => void;
}) {
	const t = useTranslate();
	const [token, setToken] = useState(() => getProviderToken() ?? '');
	const [revealed, setRevealed] = useState(false);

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
				type={revealed ? InputType.TEXT : InputType.PASSWORD}
				autoComplete={AutoComplete.OFF}
				value={token}
				hint={t('home.token.help')}
				onChange={change}
				trailing={
					<BaseButton
						variant={BaseButtonVariant.ICON}
						label={revealed ? t('home.token.hide') : t('home.token.show')}
						aria-pressed={revealed}
						onClick={() => setRevealed(!revealed)}
					>
						<BaseIcon name={revealed ? IconName.EYE_OFF : IconName.EYE} />
					</BaseButton>
				}
			/>
			<div className={styles.actions}>
				<BaseButton variant={BaseButtonVariant.GHOST} onClick={() => change('')}>
					{t('home.token.clear')}
				</BaseButton>
				<BaseButton onClick={onValidate}>{t('home.token.validate')}</BaseButton>
			</div>
		</BaseModal>
	);
}
