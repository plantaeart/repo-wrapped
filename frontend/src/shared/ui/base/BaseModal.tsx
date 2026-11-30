import {
	useEffect,
	useId,
	useRef,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	type ReactNode
} from 'react';
import styles from '@/shared/ui/base/BaseModal.module.css';
import { BaseButton } from '@/shared/ui/base/BaseButton';
import { BaseButtonVariant } from '@/shared/ui/base/baseButtonVariant';
import { BaseIcon } from '@/shared/ui/base/BaseIcon';
import { IconName } from '@/shared/ui/base/iconName';
import { Key } from '@/shared/constants/htmlAttributes';

/**
 * A modal on the native `dialog`: focus trap and top layer come from the platform. The parent owns `open`;
 * Escape, the close button and a click on the backdrop all ask it to close through `onClose`.
 */
export function BaseModal({
	open,
	title,
	closeLabel,
	onClose,
	children
}: {
	open: boolean;
	title: string;
	closeLabel: string;
	onClose: () => void;
	children: ReactNode;
}) {
	const titleId = useId();
	const dialog = useRef<HTMLDialogElement>(null);
	const opener = useRef<Element | null>(null);
	const pressedOnBackdrop = useRef(false);

	useEffect(() => {
		const element = dialog.current;
		if (!element) return;
		if (open && !element.open) {
			opener.current = document.activeElement;
			element.showModal();
		} else if (!open && element.open) {
			element.close();
			if (opener.current instanceof HTMLElement) opener.current.focus();
			opener.current = null;
		}
	}, [open]);

	function keyDown(event: KeyboardEvent<HTMLDialogElement>) {
		if (event.key !== Key.ESCAPE) return;
		event.preventDefault();
		onClose();
	}

	// A drag that starts inside (selecting text) and ends on the backdrop is not a click on the backdrop.
	function backdropPress(event: PointerEvent<HTMLDialogElement>) {
		pressedOnBackdrop.current = event.target === event.currentTarget;
	}

	function backdropClick(event: MouseEvent<HTMLDialogElement>) {
		if (event.target === event.currentTarget && pressedOnBackdrop.current) onClose();
		pressedOnBackdrop.current = false;
	}

	return (
		<dialog
			ref={dialog}
			className={styles.dialog}
			aria-labelledby={titleId}
			onCancel={(event) => event.preventDefault()}
			onKeyDown={keyDown}
			onPointerDown={backdropPress}
			onClick={backdropClick}
		>
			{open && (
				<div className={styles.content}>
					<h2 id={titleId} className={styles.title}>
						{title}
					</h2>
					{children}
					<div className={styles.close}>
						<BaseButton variant={BaseButtonVariant.ICON} label={closeLabel} onClick={onClose}>
							<BaseIcon name={IconName.CLOSE} />
						</BaseButton>
					</div>
				</div>
			)}
		</dialog>
	);
}
