export const PlayerKey = { PREVIOUS: 'ArrowLeft', NEXT: 'ArrowRight', PAUSE: ' ' } as const;
export type PlayerKey = (typeof PlayerKey)[keyof typeof PlayerKey];
