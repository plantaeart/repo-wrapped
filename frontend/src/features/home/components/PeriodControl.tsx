import { useMemo } from 'react';
import type { PeriodChoice } from '@/features/home/components/periodChoice';
import { PeriodMode } from '@/features/home/components/periodMode';
import styles from '@/features/home/components/PeriodControl.module.css';
import { periodYears } from '@/features/home/components/periodYears';
import { InputType } from '@/shared/constants/htmlAttributes';
import { ISO_MONTH_LENGTH, MIN_PERIOD_DAY } from '@/shared/constants/period';
import type { MessageKey } from '@/shared/i18n/messageKey';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BaseInput } from '@/shared/ui/base/BaseInput';
import { BaseSelect } from '@/shared/ui/base/BaseSelect';

const MODE_LABEL = {
	[PeriodMode.ALL]: 'home.period.all',
	[PeriodMode.YEAR]: 'home.period.year',
	[PeriodMode.MONTH]: 'home.period.month',
	[PeriodMode.CUSTOM]: 'home.period.custom'
} as const satisfies Record<PeriodMode, MessageKey>;

/** The period of the Wrapped: all time, a year, a month or a custom range; `today` is `YYYY-MM-DD`. A disabled control changes nothing. */
export function PeriodControl({
	choice,
	onChange,
	today,
	createdAt,
	invalid,
	disabled
}: {
	choice: PeriodChoice;
	onChange: (choice: PeriodChoice) => void;
	today: string;
	createdAt: string | undefined;
	invalid: boolean;
	disabled: boolean;
}) {
	const t = useTranslate();
	const modes = Object.values(PeriodMode).map((mode) => ({
		value: mode,
		label: t(MODE_LABEL[mode])
	}));
	const years = useMemo(
		() => periodYears(today, createdAt).map((year) => ({ value: year, label: year })),
		[today, createdAt]
	);
	const error = invalid ? t('home.period.invalid') : undefined;
	const select = {
		placeholder: '',
		searchLabel: t('home.searchLabel'),
		emptyText: t('home.noMatch'),
		disabled
	};
	return (
		<div className={styles.period}>
			<BaseSelect
				{...select}
				label={t('home.period.label')}
				options={modes}
				value={choice.mode}
				onChange={(mode) => onChange({ ...choice, mode: mode as PeriodMode })}
			/>
			{choice.mode === PeriodMode.YEAR && (
				<BaseSelect
					{...select}
					label={t('home.period.year')}
					options={years}
					value={choice.year}
					onChange={(year) => onChange({ ...choice, year })}
				/>
			)}
			{choice.mode === PeriodMode.MONTH && (
				<BaseInput
					label={t('home.period.month')}
					type={InputType.MONTH}
					max={today.slice(0, ISO_MONTH_LENGTH)}
					value={choice.month}
					error={error}
					disabled={disabled}
					onChange={(month) => onChange({ ...choice, month })}
				/>
			)}
			{choice.mode === PeriodMode.CUSTOM && (
				<>
					<BaseInput
						label={t('home.period.from')}
						type={InputType.DATE}
						min={MIN_PERIOD_DAY}
						max={today}
						value={choice.from}
						disabled={disabled}
						onChange={(from) => onChange({ ...choice, from })}
					/>
					<BaseInput
						label={t('home.period.to')}
						type={InputType.DATE}
						min={MIN_PERIOD_DAY}
						max={today}
						value={choice.to}
						error={error}
						disabled={disabled}
						onChange={(to) => onChange({ ...choice, to })}
					/>
				</>
			)}
		</div>
	);
}
