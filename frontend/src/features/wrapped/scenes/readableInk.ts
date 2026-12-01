const BYTE = 255;
const RED = 0.299;
const GREEN = 0.587;
const BLUE = 0.114;
const RED_SHIFT = 16;
const GREEN_SHIFT = 8;

const brightness = (color: number): number =>
	(RED * ((color >> RED_SHIFT) & BYTE) +
		GREEN * ((color >> GREEN_SHIFT) & BYTE) +
		BLUE * (color & BYTE)) /
	BYTE;

/** Whichever of two ink colors stands out more against a background color. */
export function readableInk(background: number, light: number, dark: number): number {
	const level = brightness(background);
	return Math.abs(level - brightness(light)) >= Math.abs(level - brightness(dark)) ? light : dark;
}
