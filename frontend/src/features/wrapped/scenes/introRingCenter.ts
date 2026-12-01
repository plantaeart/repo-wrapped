const CENTER_X_SHARE = 0.62;
const CENTER_Y_SHARE = 0.38;

/** Where the intro ring sits: up and right of the middle, away from the text at the bottom left. */
export function introRingCenter(width: number, height: number): { x: number; y: number } {
	return { x: width * CENTER_X_SHARE, y: height * CENTER_Y_SHARE };
}
