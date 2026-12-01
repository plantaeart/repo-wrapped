import type { IconName } from '@/shared/ui/base/iconName';

/** One line of the closing recap: an icon, the number or name that sums a slide up, and what it is. */
export type RecapEntry = { icon: IconName; value: string; label: string };
