import type { ReactNode } from 'react';
import { CSS_STEP, cssVariable } from '@/shared/ui/cssVariable';
import styles from '@/features/wrapped/slides/Reveal.module.css';
import { joinTokens } from '@/shared/ui/base/joinTokens';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

/** Fades and lifts its content in after `step` beats; shown at once, without a step, with reduced motion. */
export function Reveal({ step, children }: { step: number; children: ReactNode }) {
	const reduced = useReducedMotion();
	return (
		<div
			className={joinTokens(styles.layer, !reduced && styles.reveal)}
			style={reduced ? undefined : cssVariable(CSS_STEP, step)}
			data-step={reduced ? undefined : step}
		>
			{children}
		</div>
	);
}
