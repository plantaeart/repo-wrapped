import styles from '@/features/home/components/ContributorAvatar.module.css';
import { NO_ALT } from '@/shared/constants/htmlAttributes';

/** A decorative avatar: the name next to it already says who it is. */
export function ContributorAvatar({ url }: { url: string }) {
	return <img className={styles.avatar} src={url} alt={NO_ALT} />;
}
