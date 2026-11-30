/** Branches as polylines of [x, y] vertices, and commit dots that sit on a vertex of one branch. */
export interface GitGraph {
	branches: ReadonlyArray<ReadonlyArray<readonly [number, number]>>;
	commits: ReadonlyArray<{ branch: number; x: number; y: number }>;
}
