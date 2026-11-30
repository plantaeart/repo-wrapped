import { useState, type SubmitEvent } from 'react';
import { ContributorPicker } from '@/features/home/components/ContributorPicker';
import styles from '@/features/home/components/HomeForm.module.css';
import { looksLikeRepoUrl } from '@/features/home/components/looksLikeRepoUrl';
import { ProblemMessage } from '@/features/home/components/ProblemMessage';
import { RepoSummary } from '@/features/home/components/RepoSummary';
import { TokenField } from '@/features/home/components/TokenField';
import { useContributors } from '@/features/home/hooks/useContributors';
import { ProblemError } from '@/shared/api/problemError';
import { AriaLive, ButtonType, InputType } from '@/shared/constants/htmlAttributes';
import { ErrorCode } from '@/shared/enums/errorCode';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function HomeForm() {
	const t = useTranslate();
	const [value, setValue] = useState('');
	const [submitted, setSubmitted] = useState<string>();
	const [invalid, setInvalid] = useState(false);
	const contributors = useContributors(submitted);

	function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const url = value.trim();
		const plausible = looksLikeRepoUrl(url);
		setInvalid(!plausible);
		if (!plausible) return;
		// A same-URL resubmit has the same query key, so it must refetch (e.g. after a token was added).
		if (url === submitted) void contributors.refetch();
		else setSubmitted(url);
	}

	const needsToken =
		contributors.error instanceof ProblemError &&
		contributors.error.code === ErrorCode.PROVIDER_AUTH_REQUIRED;

	return (
		<>
			<form className={styles.form} onSubmit={submit} noValidate>
				<label className={styles.field}>
					{t('home.urlLabel')}
					<input
						type={InputType.URL}
						placeholder={t('home.urlPlaceholder')}
						value={value}
						onChange={(event) => setValue(event.target.value)}
					/>
				</label>
				<button type={ButtonType.SUBMIT} disabled={contributors.isFetching}>
					{contributors.isFetching ? t('home.loading') : t('home.submit')}
				</button>
				<div aria-live={AriaLive.POLITE}>
					{invalid && <p className={styles.invalid}>{t('home.invalidUrl')}</p>}
					{!invalid && contributors.error && <ProblemMessage error={contributors.error} />}
				</div>
				<TokenField open={needsToken} />
			</form>
			{contributors.data && submitted && (
				<>
					<RepoSummary repo={contributors.data.repo} />
					<ContributorPicker
						key={submitted}
						repoUrl={submitted}
						contributors={contributors.data.contributors}
					/>
				</>
			)}
		</>
	);
}
