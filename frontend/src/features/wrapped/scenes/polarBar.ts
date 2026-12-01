/** One radial bar of the activity clock: the hour, its angle in radians clockwise from the top, where it starts, its length and whether it is the peak hour. */
export type PolarBar = {
	hour: number;
	angle: number;
	inner: number;
	length: number;
	peak: boolean;
};
