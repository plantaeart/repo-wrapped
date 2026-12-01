import { useEffect, useState } from 'react';
import { buildDecodeFrame } from '@/features/wrapped/scenes/buildDecodeFrame';
import styles from '@/features/wrapped/slides/parts/DecodeName.module.css';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { AnimationState } from '@/shared/ui/animationState';
import { useDocumentVisibility } from '@/shared/ui/useDocumentVisibility';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';
import visuallyHidden from '@/shared/ui/visuallyHidden.module.css';

const START_DELAY_MS = 450;
const DECODE_MS = 1400;
const FLICKER_MS = 60;

/**
 * `owner/name` revealed by decoding: scrambled glyphs lock into the real letters from left to right, then light
 * sweeps along it. The real name is read once by assistive technology and shown at once with reduced motion; the
 * decode waits while the tab is hidden.
 */
export function DecodeName({ owner, name }: { owner: string; name: string }) {
	const t = useTranslate();
	const reduced = useReducedMotion();
	const visible = useDocumentVisibility();
	const [elapsed, setElapsed] = useState(0);
	const done = reduced || elapsed >= START_DELAY_MS + DECODE_MS;
	useEffect(() => {
		if (done || !visible) return;
		let last = performance.now();
		let frame = requestAnimationFrame(function step(now) {
			setElapsed((total) => total + now - last);
			last = now;
			frame = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(frame);
	}, [done, visible]);

	const split = Array.from(owner + t('home.repoSeparator')).length;
	const text = owner + t('home.repoSeparator') + name;
	const progress = Math.min(1, Math.max(0, (elapsed - START_DELAY_MS) / DECODE_MS));
	const shown = done
		? Array.from(text)
		: Array.from(buildDecodeFrame(text, progress, Math.floor(elapsed / FLICKER_MS)));
	return (
		<span>
			<span className={visuallyHidden.hidden}>{t('home.repoName', { owner, name })}</span>
			<span
				className={styles.name}
				aria-hidden
				data-motion={reduced ? AnimationState.STILL : AnimationState.RUNNING}
			>
				<span className={styles.owner}>{shown.slice(0, split).join('')}</span>
				<span>{shown.slice(split).join('')}</span>
			</span>
		</span>
	);
}
