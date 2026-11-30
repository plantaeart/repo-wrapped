import { useId, type ComponentProps } from 'react';
import styles from '@/shared/ui/base/BaseInput.module.css';
import { InputType } from '@/shared/constants/htmlAttributes';

/** A labelled text field; the hint and the error are linked to the input for assistive technology. */
export function BaseInput({
	label,
	hint,
	error,
	onChange,
	type = InputType.TEXT,
	...rest
}: Omit<ComponentProps<'input'>, 'className' | 'id' | 'onChange' | 'type'> & {
	label: string;
	hint?: string | undefined;
	error?: string | undefined;
	type?: string;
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
			<input
				{...rest}
				id={id}
				type={type}
				className={styles.input}
				aria-describedby={describedBy}
				aria-invalid={error ? true : undefined}
				onChange={(event) => onChange(event.target.value)}
			/>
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
