const BYTE = 255;
const RED_SHIFT = 16;
const GREEN_SHIFT = 8;

function channel(color: number, shift: number): number {
	return (color >> shift) & BYTE;
}

/** Linear blend of two 0xRRGGBB colors: 0 gives `from`, 1 gives `to`. */
export function mixColors(from: number, to: number, amount: number): number {
	const t = Math.min(1, Math.max(0, amount));
	const mix = (shift: number) =>
		Math.round(channel(from, shift) + (channel(to, shift) - channel(from, shift)) * t);
	return (mix(RED_SHIFT) << RED_SHIFT) | (mix(GREEN_SHIFT) << GREEN_SHIFT) | mix(0);
}
