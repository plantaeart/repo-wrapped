import type { ComponentProps } from 'react';
import styles from '@/shared/ui/base/BaseButton.module.css';
import { joinTokens } from '@/shared/ui/base/joinTokens';
import { BaseButtonVariant } from '@/shared/ui/base/baseButtonVariant';
import { ButtonType } from '@/shared/constants/htmlAttributes';

/** A native button; `label` is the accessible name of an icon button, `loading` disables it and marks it busy. */
export function BaseButton({
	variant = BaseButtonVariant.PRIMARY,
	loading = false,
	label,
	type = ButtonType.BUTTON,
	disabled = false,
	children,
	...rest
}: Omit<ComponentProps<'button'>, 'className'> & {
	variant?: BaseButtonVariant;
	loading?: boolean;
	label?: string;
}) {
	return (
		<button
			{...rest}
			type={type}
			className={joinTokens(styles.button, styles[variant])}
			disabled={disabled || loading}
			aria-busy={loading || undefined}
			aria-label={label}
		>
			{children}
		</button>
	);
}
