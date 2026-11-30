import type { Chronotype } from '@/shared/enums/chronotype';
import { t } from '@/shared/i18n/translate';

export const chronotypeLabel = (chronotype: Chronotype): string =>
	t(`slides.activityClock.chronotype.${chronotype}`);
