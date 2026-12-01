/** A dot travelling along a branch: its path, the trip length in seconds and its (negative) start offset. */
export type Traveler = {
	xs: readonly number[];
	ys: readonly number[];
	duration: number;
	delay: number;
};
