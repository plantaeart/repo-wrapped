import { ICON_ATTRIBUTES } from '@/shared/ui/base/iconAttributes';

const CROSS = 'M6 6l12 12M18 6L6 18';

export function CloseIcon() {
	return (
		<svg {...ICON_ATTRIBUTES} aria-hidden>
			<path d={CROSS} />
		</svg>
	);
}
