import type { CSSProperties } from 'react';

export const CSS_STEP = '--step';
export const CSS_INDEX = '--i';

/** An inline style that sets one CSS custom property, which the motion keyframes read. */
export const cssVariable = (name: string, value: number): CSSProperties =>
	({ [name]: value }) as CSSProperties;
