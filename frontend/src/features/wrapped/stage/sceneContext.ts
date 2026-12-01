import type { SceneColors } from '@/features/wrapped/stage/sceneColors';

/** What a scene factory receives: the canvas size in pixels and the colors of its slide's theme. */
export type SceneContext = { width: number; height: number; colors: SceneColors };
