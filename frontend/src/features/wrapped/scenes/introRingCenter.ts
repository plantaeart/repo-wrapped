const CENTER_X_SHARE = 0.5;
const CENTER_Y_SHARE = 0.5;

/** Where the intro ring sits: the middle, behind the centered name. */
export function introRingCenter(width: number, height: number): { x: number; y: number } {
	return { x: width * CENTER_X_SHARE, y: height * CENTER_Y_SHARE };
}
