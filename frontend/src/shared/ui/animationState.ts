export const AnimationState = { RUNNING: 'running', PAUSED: 'paused', STILL: 'still' } as const;
export type AnimationState = (typeof AnimationState)[keyof typeof AnimationState];
