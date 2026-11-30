import { ICON_ATTRIBUTES } from '@/shared/ui/base/iconAttributes';

const CHEVRON = 'M6 9l6 6 6-6';

export function ChevronIcon() {
	return (
		<svg {...ICON_ATTRIBUTES} aria-hidden>
			<path d={CHEVRON} />
		</svg>
	);
}
