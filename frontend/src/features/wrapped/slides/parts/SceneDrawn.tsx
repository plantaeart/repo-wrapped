import type { ReactNode } from 'react';
import styles from '@/features/wrapped/slides/parts/Parts.module.css';
import { useStageActive } from '@/features/wrapped/stage/StageContext';
import { joinTokens } from '@/shared/ui/base/joinTokens';
import visuallyHidden from '@/shared/ui/visuallyHidden.module.css';

/**
 * Content that a scene also draws: with the canvas behind it, it stays in the page for assistive technology
 * but out of sight; without a canvas (no WebGL, reduced motion) it is the visible text.
 */
export function SceneDrawn({ children }: { children: ReactNode }) {
	return (
		<div className={joinTokens(styles.drawn, useStageActive() && visuallyHidden.hidden)}>
			{children}
		</div>
	);
}
