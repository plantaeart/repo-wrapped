/** One particle of a background field: a position as a share of the canvas, and how large and how fast its depth makes it. */
export type DepthParticle = {
	layer: number;
	x: number;
	y: number;
	size: number;
	speed: number;
	phase: number;
};
