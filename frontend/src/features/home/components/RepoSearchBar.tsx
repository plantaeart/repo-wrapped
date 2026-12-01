import { useState, type SubmitEvent } from 'react';
import { defaultPeriodChoice } from '@/features/home/components/defaultPeriodChoice';
import { ContributorSelect, GLOBAL_LOGIN } from '@/features/home/components/ContributorSelect';
import { looksLikeRepoUrl } from '@/features/home/components/looksLikeRepoUrl';
import { PeriodControl } from '@/features/home/components/PeriodControl';
import { periodRange } from '@/features/home/components/periodRange';
import { ProblemMessage } from '@/features/home/components/ProblemMessage';
import styles from '@/features/home/components/RepoSearchBar.module.css';
import { RepoSummaryPanel } from '@/features/home/components/RepoSummaryPanel';
import { TokenModal } from '@/features/home/components/TokenModal';
import { useContributors } from '@/features/home/hooks/useContributors';
import { useStartWrapped } from '@/features/home/hooks/useStartWrapped';
import { ISO_DATE_LENGTH } from '@/shared/constants/period';
import { ProblemError } from '@/shared/api/problemError';
import { AriaLive, ButtonType, InputType } from '@/shared/constants/htmlAttributes';
import { ErrorCode } from '@/shared/enums/errorCode';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BaseButton } from '@/shared/ui/base/BaseButton';
import { BaseIcon } from '@/shared/ui/base/BaseIcon';
import { IconName } from '@/shared/ui/base/iconName';
import { BaseButtonVariant } from '@/shared/ui/base/baseButtonVariant';
import { BaseInput } from '@/shared/ui/base/BaseInput';

/** The floating bar: repository URL, contributor, token and the button that starts the Wrapped. */
export function RepoSearchBar() {
	const t = useTranslate();
	const [value, setValue] = useState('');
	const [submitted, setSubmitted] = useState<string>();
	const [invalid, setInvalid] = useState(false);
	const [login, setLogin] = useState(GLOBAL_LOGIN);
	const [today] = useState(() => new Date().toISOString().slice(0, ISO_DATE_LENGTH));
	const [choice, setChoice] = useState(() => defaultPeriodChoice(today));
	const [tokenOpen, setTokenOpen] = useState(false);
	const [dismissedError, setDismissedError] = useState<Error | null>(null);
	const contributors = useContributors(submitted);
	const start = useStartWrapped(submitted ?? '');

	function submit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		const url = value.trim();
		const plausible = looksLikeRepoUrl(url);
		setInvalid(!plausible);
		if (!plausible) return;
		setLogin(GLOBAL_LOGIN);
		setChoice(defaultPeriodChoice(today));
		// A same-URL resubmit has the same query key, so it must refetch (e.g. after a token was added).
		if (url === submitted) void contributors.refetch();
		else setSubmitted(url);
	}

	const needsToken =
		contributors.error instanceof ProblemError &&
		contributors.error.code === ErrorCode.PROVIDER_AUTH_REQUIRED;
	// The modal opens by itself for each new auth problem; closing it dismisses that problem only.
	const modalOpen = tokenOpen || (needsToken && contributors.error !== dismissedError);
	const period = periodRange(choice, today);
	const canWrap =
		contributors.data !== undefined && submitted === value.trim() && period !== undefined;

	function closeToken() {
		setTokenOpen(false);
		setDismissedError(contributors.error);
	}

	function validateToken() {
		closeToken();
		if (submitted) void contributors.refetch();
	}

	return (
		<div className={styles.dock}>
			{contributors.data && submitted && <RepoSummaryPanel repo={contributors.data.repo} />}
			<form className={styles.bar} onSubmit={submit} noValidate>
				<div className={styles.row}>
					<BaseInput
						label={t('home.urlLabel')}
						type={InputType.URL}
						placeholder={t('home.urlPlaceholder')}
						value={value}
						error={invalid ? t('home.invalidUrl') : undefined}
						onChange={setValue}
					/>
					<BaseButton
						type={ButtonType.SUBMIT}
						variant={BaseButtonVariant.GHOST}
						loading={contributors.isFetching}
					>
						{contributors.isFetching ? t('home.loading') : t('home.submit')}
					</BaseButton>
				</div>
				<PeriodControl
					choice={choice}
					onChange={setChoice}
					today={today}
					createdAt={contributors.data?.repo.createdAt}
					invalid={period === undefined}
					disabled={contributors.data === undefined}
				/>
				<div className={styles.row}>
					<ContributorSelect
						contributors={contributors.data?.contributors}
						login={login}
						onChange={setLogin}
					/>
					<div className={styles.actions}>
						<BaseButton
							variant={BaseButtonVariant.ICON}
							label={t('home.token.open')}
							onClick={() => setTokenOpen(true)}
						>
							<BaseIcon name={IconName.KEY} />
						</BaseButton>
						<BaseButton
							disabled={!canWrap}
							loading={start.isPending}
							onClick={() => start.mutate({ login, ...(period && { period }) })}
						>
							{start.isPending ? t('home.starting') : t('home.start')}
						</BaseButton>
					</div>
				</div>
			</form>
			<div className={styles.messages} aria-live={AriaLive.POLITE}>
				{!invalid && contributors.error && <ProblemMessage error={contributors.error} />}
				{start.error && <ProblemMessage error={start.error} />}
			</div>
			<TokenModal
				open={modalOpen}
				authRequired={needsToken}
				onValidate={validateToken}
				onClose={closeToken}
			/>
		</div>
	);
}
