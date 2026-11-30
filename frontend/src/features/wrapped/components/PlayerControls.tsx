import styles from '@/features/wrapped/components/PlayerControls.module.css';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BaseButton } from '@/shared/ui/base/BaseButton';
import { BaseButtonVariant } from '@/shared/ui/base/baseButtonVariant';
import { BaseIcon } from '@/shared/ui/base/BaseIcon';
import { IconName } from '@/shared/ui/base/iconName';

/** Icon buttons in a glass bar; each is named by the messages for assistive technology. */
export function PlayerControls({
	paused,
	isLast,
	onPrevious,
	onNext,
	onTogglePause,
	onReplay,
	onClose
}: {
	paused: boolean;
	isLast: boolean;
	onPrevious: () => void;
	onNext: () => void;
	onTogglePause: () => void;
	onReplay: () => void;
	onClose: () => void;
}) {
	const t = useTranslate();
	return (
		<div className={styles.controls}>
			<BaseButton
				variant={BaseButtonVariant.ICON}
				label={t('player.previous')}
				onClick={onPrevious}
			>
				<BaseIcon name={IconName.PREVIOUS} />
			</BaseButton>
			<BaseButton
				variant={BaseButtonVariant.ICON}
				label={t(paused ? 'player.resume' : 'player.pause')}
				onClick={onTogglePause}
			>
				<BaseIcon name={paused ? IconName.PLAY : IconName.PAUSE} />
			</BaseButton>
			<BaseButton variant={BaseButtonVariant.ICON} label={t('player.next')} onClick={onNext}>
				<BaseIcon name={IconName.NEXT} />
			</BaseButton>
			{isLast && (
				<BaseButton variant={BaseButtonVariant.ICON} label={t('player.replay')} onClick={onReplay}>
					<BaseIcon name={IconName.REPLAY} />
				</BaseButton>
			)}
			<BaseButton variant={BaseButtonVariant.ICON} label={t('player.close')} onClick={onClose}>
				<BaseIcon name={IconName.CLOSE} />
			</BaseButton>
		</div>
	);
}
