import { useId, type ComponentProps, type ReactNode } from 'react';
import styles from '@/shared/ui/base/BaseInput.module.css';
import { InputType } from '@/shared/constants/htmlAttributes';

/** A labelled text field; the hint and the error are linked to the input for assistive technology. `trailing` is a control shown inside the field, after the input. */
export function BaseInput({
	label,
	hint,
	error,
	onChange,
	type = InputType.TEXT,
	trailing,
	...rest
}: Omit<ComponentProps<'input'>, 'className' | 'id' | 'onChange' | 'type'> & {
	label: string;
	hint?: string | undefined;
	error?: string | undefined;
	type?: string;
	trailing?: ReactNode;
	onChange: (value: string) => void;
}) {
	const id = useId();
	const hintId = `${id}-hint`;
	const errorId = `${id}-error`;
	const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
	return (
		<div className={styles.field}>
			<label htmlFor={id} className={styles.label}>
				{label}
			</label>
			<div className={styles.control}>
				<input
					{...rest}
					id={id}
					type={type}
					className={styles.input}
					aria-describedby={describedBy}
					aria-invalid={error ? true : undefined}
					onChange={(event) => onChange(event.target.value)}
				/>
				{trailing}
			</div>
			{hint && (
				<p id={hintId} className={styles.hint}>
					{hint}
				</p>
			)}
			{error && (
				<p id={errorId} className={styles.error}>
					{error}
				</p>
			)}
		</div>
	);
}
