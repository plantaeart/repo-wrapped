import { Children, type ReactNode } from 'react';
import { Reveal } from '@/features/wrapped/slides/Reveal';
import styles from '@/features/wrapped/slides/SlideFrame.module.css';
import type { SlideKind } from '@/features/wrapped/slides/slideKind';
import { slideThemeOf } from '@/features/wrapped/slides/slideThemeOf';
import { useStageActive } from '@/features/wrapped/stage/StageContext';
import { SLIDE_GRADIENT_ANGLE } from '@/shared/constants/slides';
import { AnimationState } from '@/shared/ui/animationState';
import { joinTokens } from '@/shared/ui/base/joinTokens';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

const TITLE_STEP = 0;
const FIRST_CHILD_STEP = 1;

/**
 * A slide's text: a heading and its content, revealed in order, set at the start and the bottom over the scene.
 * `centered` sets everything on the middle line instead, for the slides that open and close the story.
 * Without a canvas behind it, the frame paints the gradient of its kind itself.
 */
export function SlideFrame({
	kind,
	title,
	centered = false,
	children
}: {
	kind: SlideKind;
	title: string;
	centered?: boolean;
	children: ReactNode;
}) {
	const theme = slideThemeOf(kind);
	const reduced = useReducedMotion();
	const staged = useStageActive();
	return (
		<article
			className={joinTokens(styles.frame, centered && styles.centered)}
			style={
				staged
					? undefined
					: {
							background: `linear-gradient(${SLIDE_GRADIENT_ANGLE}, var(${theme.from}), var(${theme.to}))`
						}
			}
			data-motion={reduced ? AnimationState.STILL : AnimationState.RUNNING}
		>
			<Reveal step={TITLE_STEP}>
				<h2 className={styles.title}>{title}</h2>
			</Reveal>
			{Children.toArray(children).map((child, index) => (
				<Reveal key={index} step={FIRST_CHILD_STEP + index}>
					{child}
				</Reveal>
			))}
		</article>
	);
}
