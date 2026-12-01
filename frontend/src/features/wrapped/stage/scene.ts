import type { Container } from 'pixi.js';

/** What a slide draws: a container, and a function that advances it to `time` seconds since it was mounted. */
export type Scene = { container: Container; update: (time: number) => void };
