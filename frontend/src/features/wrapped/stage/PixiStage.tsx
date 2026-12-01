import { useEffect, useRef, useState } from 'react';
import type { SlideKind } from '@/features/wrapped/slides/slideKind';
import { createStage } from '@/features/wrapped/stage/createStage';
import styles from '@/features/wrapped/stage/PixiStage.module.css';
import type { SceneFactory } from '@/features/wrapped/stage/sceneFactory';
import type { SlideTransition } from '@/features/wrapped/stage/slideTransition';
import type { Stage } from '@/features/wrapped/stage/stage';

/**
 * The canvas behind the story: the scene is swapped when the slide's factory changes (the slides are built once
 * per story, so that is once per slide). If WebGL cannot start, `onUnavailable` lets the player fall back to plain gradients.
 */
export function PixiStage({
	scene,
	kind,
	transition,
	paused,
	onUnavailable
}: {
	scene: SceneFactory | undefined;
	kind: SlideKind;
	transition: SlideTransition;
	paused: boolean;
	onUnavailable: () => void;
}) {
	const host = useRef<HTMLDivElement>(null);
	const [stage, setStage] = useState<Stage>();

	useEffect(() => {
		const element = host.current;
		if (!element) return;
		let alive = true;
		let created: Stage | undefined;
		createStage(element).then(
			(value) => {
				if (!alive) return value.destroy();
				created = value;
				setStage(value);
			},
			() => {
				if (alive) onUnavailable();
			}
		);
		return () => {
			alive = false;
			created?.destroy();
			setStage(undefined);
		};
	}, [onUnavailable]);

	useEffect(() => {
		if (stage && scene) stage.show(scene, kind, transition);
	}, [stage, scene, kind, transition]);

	useEffect(() => {
		stage?.setPaused(paused);
	}, [stage, paused]);

	return <div ref={host} className={styles.stage} aria-hidden />;
}
