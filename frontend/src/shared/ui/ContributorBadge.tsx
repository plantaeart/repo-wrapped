import { useState } from 'react';
import { NO_ALT } from '@/shared/constants/htmlAttributes';
import { joinTokens } from '@/shared/ui/base/joinTokens';
import styles from '@/shared/ui/ContributorBadge.module.css';
import { initialsOf } from '@/shared/ui/initialsOf';

const PALETTE_SIZE = 6;

/** A stable palette slot for a name, so a person keeps the same disc color. */
const slotOf = (name: string): number =>
	([...name].reduce((sum, letter) => sum + (letter.codePointAt(0) ?? 0), 0) % PALETTE_SIZE) + 1;

/**
 * A person as a round picture and a name. The picture is decoration (the name is the readable text); with no
 * address, or if the picture fails to load, a disc with the initials takes its place.
 */
export function ContributorBadge({
	name,
	avatarSrc,
	large = false
}: {
	name: string;
	avatarSrc?: string | undefined;
	large?: boolean;
}) {
	const [failed, setFailed] = useState(false);
	return (
		<span className={joinTokens(styles.badge, large && styles.large)}>
			{avatarSrc && !failed ? (
				<img
					className={styles.picture}
					src={avatarSrc}
					alt={NO_ALT}
					onError={() => setFailed(true)}
				/>
			) : (
				<span
					className={styles.picture}
					style={{ background: `var(--language-${slotOf(name)})` }}
					aria-hidden
				>
					{initialsOf(name)}
				</span>
			)}
			<span className={styles.name}>{name}</span>
		</span>
	);
}
