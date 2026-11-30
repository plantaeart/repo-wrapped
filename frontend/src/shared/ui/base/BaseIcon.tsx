import { ICON_ATTRIBUTES } from '@/shared/ui/base/iconAttributes';
import type { IconName } from '@/shared/ui/base/iconName';
import { ICON_PATHS } from '@/shared/ui/base/iconPaths';

/** A decorative inline icon, drawn in the text colour. */
export function BaseIcon({ name }: { name: IconName }) {
	return (
		<svg {...ICON_ATTRIBUTES} aria-hidden>
			<path d={ICON_PATHS[name]} />
		</svg>
	);
}
