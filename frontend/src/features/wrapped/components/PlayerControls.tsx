import styles from '@/features/wrapped/components/PlayerControls.module.css';
import { ButtonType } from '@/shared/constants/htmlAttributes';
import { useTranslate } from '@/shared/i18n/useTranslate';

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
			<button type={ButtonType.BUTTON} onClick={onPrevious}>
				{t('player.previous')}
			</button>
			<button type={ButtonType.BUTTON} onClick={onTogglePause}>
				{t(paused ? 'player.resume' : 'player.pause')}
			</button>
			<button type={ButtonType.BUTTON} onClick={onNext}>
				{t('player.next')}
			</button>
			{isLast && (
				<button type={ButtonType.BUTTON} onClick={onReplay}>
					{t('player.replay')}
				</button>
			)}
			<button type={ButtonType.BUTTON} onClick={onClose}>
				{t('player.close')}
			</button>
		</div>
	);
}
