/** One podium column: rank 1 is the winner; slot -1, 0, 1 is left, center, right; height is in 0..1; the rest is the contributor it stands for. */
export type PodiumColumn = {
	rank: number;
	slot: -1 | 0 | 1;
	height: number;
	name: string;
	login: string | undefined;
	commits: number;
};
