/** Which way the player moved, so the new slide enters from that side. */
export const SlideDirection = { FORWARD: 'forward', BACK: 'back' } as const;
export type SlideDirection = (typeof SlideDirection)[keyof typeof SlideDirection];
