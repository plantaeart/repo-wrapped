import type { ReactNode } from 'react';
import styles from '@/features/wrapped/slides/SlideFrame.module.css';
import type { SlideKind } from '@/features/wrapped/slides/slideKind';
import { slideThemes } from '@/features/wrapped/slides/slideThemes';
import { SLIDE_GRADIENT_ANGLE } from '@/shared/constants/slides';

/** Full-height slide with the gradient of its kind and a heading. */
export function SlideFrame({
	kind,
	title,
	children
}: {
	kind: SlideKind;
	title: string;
	children: ReactNode;
}) {
	const { from, to } = slideThemes[kind];
	return (
		<article
			className={styles.frame}
			style={{ background: `linear-gradient(${SLIDE_GRADIENT_ANGLE}, var(${from}), var(${to}))` }}
		>
			<h2 className={styles.title}>{title}</h2>
			{children}
		</article>
	);
}
