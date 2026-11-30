import type { BaseSelectOption } from '@/shared/ui/base/BaseSelectOption';

/** The options whose label contains `query`, ignoring case and surrounding spaces. */
export function filterSelectOptions(
	options: readonly BaseSelectOption[],
	query: string
): BaseSelectOption[] {
	const needle = query.trim().toLowerCase();
	return options.filter((option) => option.label.toLowerCase().includes(needle));
}
