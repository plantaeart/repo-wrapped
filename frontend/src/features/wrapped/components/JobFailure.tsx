import { Link } from 'react-router';
import styles from '@/features/wrapped/components/JobFailure.module.css';
import { StateScreen } from '@/features/wrapped/components/StateScreen';
import { AppRoute } from '@/shared/constants/appRoute';
import { Role } from '@/shared/constants/htmlAttributes';
import type { ErrorCode } from '@/shared/enums/errorCode';
import type { MessageKey } from '@/shared/i18n/messageKey';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BasePanel } from '@/shared/ui/base/BasePanel';

/** The message of a failed job and the way back home; a missing `problem.<code>` text fails the build. */
export function JobFailure({ code }: { code: ErrorCode }) {
	const t = useTranslate();
	const key: MessageKey = `problem.${code}`;
	return (
		<StateScreen>
			<BasePanel title={t('wrapped.failureTitle')}>
				<div role={Role.ALERT} className={styles.failure}>
					<p className={styles.message}>{t(key)}</p>
					<Link className={styles.home} to={AppRoute.HOME}>
						{t('wrapped.backHome')}
					</Link>
				</div>
			</BasePanel>
		</StateScreen>
	);
}
