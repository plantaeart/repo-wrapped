import type { ReactNode } from 'react';
import { Link } from 'react-router';
import styles from '@/shared/ui/base/BaseButton.module.css';
import { BaseButtonVariant } from '@/shared/ui/base/baseButtonVariant';
import { joinTokens } from '@/shared/ui/base/joinTokens';

/** A link to another page with the look of a BaseButton; it stays a link for the keyboard and assistive technology. */
export function BaseLinkButton({
	to,
	variant = BaseButtonVariant.PRIMARY,
	children
}: {
	to: string;
	variant?: BaseButtonVariant;
	children: ReactNode;
}) {
	return (
		<Link to={to} className={joinTokens(styles.button, styles[variant])}>
			{children}
		</Link>
	);
}
