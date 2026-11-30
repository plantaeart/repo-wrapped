import styles from '@/features/home/components/ProblemMessage.module.css';
import { ProblemError } from '@/shared/api/problemError';
import { ErrorCode } from '@/shared/enums/errorCode';
import type { MessageKey } from '@/shared/i18n/messageKey';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** The text of an API problem; a missing `problem.<code>` text fails the build. */
export function ProblemMessage({ error }: { error: Error }) {
	const t = useTranslate();
	const code = error instanceof ProblemError ? error.code : ErrorCode.SERVER_INTERNAL;
	const key: MessageKey = `problem.${code}`;
	const seconds = error instanceof ProblemError ? error.retryAfterSeconds : undefined;
	return (
		<p className={styles.problem}>
			{t(key)}
			{seconds !== undefined && ` ${t('home.retryIn', { seconds })}`}
		</p>
	);
}
