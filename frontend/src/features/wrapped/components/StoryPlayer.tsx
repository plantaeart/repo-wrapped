import { useCallback, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { PlayerControls } from '@/features/wrapped/components/PlayerControls';
import { ProgressBars } from '@/features/wrapped/components/ProgressBars';
import { SlideDirection } from '@/features/wrapped/components/slideDirection';
import styles from '@/features/wrapped/components/StoryPlayer.module.css';
import { useStoryPlayer } from '@/features/wrapped/hooks/useStoryPlayer';
import type { Slide } from '@/features/wrapped/slides/slide';
import { useCanvasSupport } from '@/features/wrapped/stage/canvasSupport';
import { PixiStage } from '@/features/wrapped/stage/PixiStage';
import { StageContext } from '@/features/wrapped/stage/StageContext';
import { HOLD_MS, TAP_ZONE_SPLIT } from '@/shared/constants/story';

/** Full-screen story: progress bars, the current slide (tap left/right to move, hold to pause), controls. */
export function StoryPlayer({
	slides,
	notice,
	onClose
}: {
	slides: readonly Slide[];
	notice?: ReactNode;
	onClose: () => void;
}) {
	const player = useStoryPlayer(slides.length);
	const pressedAt = useRef<number | undefined>(undefined);
	const slide = slides[player.index];
	const [broken, setBroken] = useState(false);
	const onUnavailable = useCallback(() => setBroken(true), []);
	const canvas = useCanvasSupport() && !broken;
	// Adjusting state while rendering (not a ref write) keeps the direction right under StrictMode.
	const [view, setView] = useState<{ index: number; direction: SlideDirection }>({
		index: player.index,
		direction: SlideDirection.FORWARD
	});
	if (view.index !== player.index) {
		setView({
			index: player.index,
			direction: player.index < view.index ? SlideDirection.BACK : SlideDirection.FORWARD
		});
	}

	const onPointerDown = () => {
		pressedAt.current = Date.now();
		player.hold();
	};
	const onClick = (event: MouseEvent<HTMLDivElement>) => {
		if (pressedAt.current !== undefined && Date.now() - pressedAt.current > HOLD_MS) return;
		const { left, width } = event.currentTarget.getBoundingClientRect();
		if ((event.clientX - left) / width < TAP_ZONE_SPLIT) player.previous();
		else player.next();
	};

	return (
		<StageContext value={canvas}>
			<section className={styles.player}>
				{canvas && slide && (
					<PixiStage
						scene={slide.scene}
						kind={slide.kind}
						transition={slide.transition}
						paused={player.paused}
						onUnavailable={onUnavailable}
					/>
				)}
				<ProgressBars count={slides.length} index={player.index} progress={player.progress} />
				{notice}
				<div
					className={styles.stage}
					onPointerDown={onPointerDown}
					onPointerUp={player.release}
					onPointerLeave={player.release}
					onPointerCancel={player.release}
					onClick={onClick}
				>
					{slide && (
						<div key={player.index} className={styles.slide} data-direction={view.direction}>
							{slide.node}
						</div>
					)}
				</div>
				<PlayerControls
					paused={player.paused}
					isLast={player.isLast}
					onPrevious={player.previous}
					onNext={player.next}
					onTogglePause={player.togglePause}
					onReplay={player.replay}
					onClose={onClose}
				/>
			</section>
		</StageContext>
	);
}
