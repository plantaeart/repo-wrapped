import { motion } from 'motion/react';
import { useRef, type MouseEvent, type ReactNode } from 'react';
import { PlayerControls } from '@/features/wrapped/components/PlayerControls';
import { ProgressBars } from '@/features/wrapped/components/ProgressBars';
import styles from '@/features/wrapped/components/StoryPlayer.module.css';
import { useStoryPlayer } from '@/features/wrapped/hooks/useStoryPlayer';
import { slideRegistry } from '@/features/wrapped/slides/slideRegistry';
import type { Highlight } from '@/shared/api/highlight';
import { HOLD_MS, TAP_ZONE_SPLIT } from '@/shared/constants/story';

/** Full-screen story: progress bars, the current slide (tap left/right to move, hold to pause), controls. */
export function StoryPlayer({
	slides,
	notice,
	onClose
}: {
	slides: readonly Highlight[];
	notice?: ReactNode;
	onClose: () => void;
}) {
	const player = useStoryPlayer(slides.length);
	const pressedAt = useRef<number | undefined>(undefined);
	const slide = slides[player.index];
	const SlideView = slide && slideRegistry[slide.kind];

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
		<section className={styles.player}>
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
				{SlideView && (
					<motion.div
						key={player.index}
						className={styles.slide}
						initial={player.reducedMotion ? false : { opacity: 0 }}
						animate={{ opacity: 1 }}
					>
						<SlideView slide={slide} />
					</motion.div>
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
	);
}
