import type { Scene } from '@/features/wrapped/stage/scene';
import type { SceneContext } from '@/features/wrapped/stage/sceneContext';

/** A slide's scene, with its highlight data already bound: only the size and colors are left. */
export type SceneFactory = (context: SceneContext) => Scene;
