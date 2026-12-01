/** One numeral of the activity clock face: the hour, its angle in radians clockwise from the top, whether it is a quarter hour and whether it is the peak hour. */
export type ClockNumeral = {
	hour: number;
	angle: number;
	major: boolean;
	peak: boolean;
};
