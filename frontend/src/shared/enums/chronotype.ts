import type { components } from '@/shared/api/schema';

export const Chronotype = {
	EARLY_BIRD: 'early_bird',
	DAY_WALKER: 'day_walker',
	NIGHT_OWL: 'night_owl'
} as const satisfies Record<string, components['schemas']['Chronotype']>;
export type Chronotype = (typeof Chronotype)[keyof typeof Chronotype];
