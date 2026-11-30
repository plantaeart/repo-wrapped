import type { ReactNode } from 'react';

export interface BaseSelectOption {
	value: string;
	label: string;
	description?: string;
	/** Decorative node before the label (an avatar). */
	leading?: ReactNode;
}
