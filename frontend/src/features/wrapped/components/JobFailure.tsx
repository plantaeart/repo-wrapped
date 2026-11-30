import { Link } from 'react-router';
import styles from '@/features/wrapped/components/JobFailure.module.css';
import { AppRoute } from '@/shared/constants/appRoute';
import type { ErrorCode } from '@/shared/enums/errorCode';
import type { MessageKey } from '@/shared/i18n/messageKey';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The message of a failed job and the way back home; a missing `problem.<code>` text fails the build. */
export function JobFailure({ code }: { code: ErrorCode }) {
	const t = useTranslate();
	const key: MessageKey = `problem.${code}`;
	return (
		<main className={styles.failure}>
			<p className={styles.message}>{t(key)}</p>
			<Link to={AppRoute.HOME}>{t('wrapped.backHome')}</Link>
		</main>
	);
}
