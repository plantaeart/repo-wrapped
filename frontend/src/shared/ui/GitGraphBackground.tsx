import { motion } from 'motion/react';
import { useId, useMemo } from 'react';
import {
	GRAPH_DOT_RADIUS,
	GRAPH_HEIGHT,
	GRAPH_FADE_SHARE,
	GRAPH_SEED,
	GRAPH_TRAVELER_RADIUS,
	GRAPH_WIDTH
} from '@/shared/constants/graph';
import { AnimationState } from '@/shared/ui/animationState';
import { buildGitGraph } from '@/shared/ui/buildGitGraph';
import { buildTravelers } from '@/shared/ui/buildTravelers';
import styles from '@/shared/ui/GitGraphBackground.module.css';
import { BACKGROUND_SVG, BRANCH_LINE, GLOW, GLOW_END, GLOW_START } from '@/shared/ui/svgAttributes';
import { useDocumentVisibility } from '@/shared/ui/useDocumentVisibility';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

const TRAVEL_EASE = 'linear';
const FADE_TIMES = [0, GRAPH_FADE_SHARE, 1 - GRAPH_FADE_SHARE, 1];
const FADE_OPACITY = [0, 1, 1, 0];

const pathOf = (points: ReadonlyArray<readonly [number, number]>) =>
	points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');

/**
 * Decorative branches and commit dots behind the page. Still on reduced motion, travelling dots stop
 * while the tab is hidden; hidden from assistive technology and never takes the pointer.
 */
export function GitGraphBackground() {
	const glowId = useId();
	const glowFill = `url(#${glowId})`;
	const reduced = useReducedMotion();
	const visible = useDocumentVisibility();
	const graph = useMemo(() => buildGitGraph(GRAPH_WIDTH, GRAPH_HEIGHT, GRAPH_SEED), []);
	const travelers = useMemo(() => buildTravelers(graph, GRAPH_SEED), [graph]);

	const state = reduced
		? AnimationState.STILL
		: visible
			? AnimationState.RUNNING
			: AnimationState.PAUSED;

	return (
		<svg {...BACKGROUND_SVG} className={styles.background} data-animation={state} aria-hidden>
			<defs>
				<radialGradient id={glowId} {...GLOW}>
					<stop {...GLOW_START} className={styles.glowStart} />
					<stop {...GLOW_END} className={styles.glowEnd} />
				</radialGradient>
			</defs>
			<rect width={GRAPH_WIDTH} height={GRAPH_HEIGHT} fill={glowFill} />
			<g className={styles.scene}>
				{graph.branches.map((branch, index) => (
					<path key={index} {...BRANCH_LINE} className={styles.branch} d={pathOf(branch)} />
				))}
				{graph.commits.map((commit) => (
					<circle
						key={commit.x * graph.branches.length + commit.branch}
						className={styles.commit}
						cx={commit.x}
						cy={commit.y}
						r={GRAPH_DOT_RADIUS}
					/>
				))}
				{state === AnimationState.RUNNING &&
					travelers.map((traveler, index) => (
						<motion.circle
							key={index}
							className={styles.traveler}
							r={GRAPH_TRAVELER_RADIUS}
							initial={{ cx: traveler.xs[0] ?? 0, cy: traveler.ys[0] ?? 0, opacity: 0 }}
							animate={{ cx: [...traveler.xs], cy: [...traveler.ys], opacity: FADE_OPACITY }}
							transition={{
								duration: traveler.duration,
								delay: traveler.delay,
								ease: TRAVEL_EASE,
								repeat: Infinity,
								opacity: {
									duration: traveler.duration,
									delay: traveler.delay,
									ease: TRAVEL_EASE,
									times: FADE_TIMES,
									repeat: Infinity
								}
							}}
						/>
					))}
			</g>
		</svg>
	);
}
