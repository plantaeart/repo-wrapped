import {
	useCallback,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	type FocusEvent,
	type KeyboardEvent,
	type MouseEvent
} from 'react';
import styles from '@/shared/ui/base/BaseSelect.module.css';
import { BaseIcon } from '@/shared/ui/base/BaseIcon';
import { IconName } from '@/shared/ui/base/iconName';
import { joinTokens } from '@/shared/ui/base/joinTokens';
import { filterSelectOptions } from '@/shared/ui/base/filterSelectOptions';
import type { BaseSelectOption } from '@/shared/ui/base/BaseSelectOption';
import { useOutsideClick } from '@/shared/ui/base/useOutsideClick';
import { AriaHasPopup, ButtonType, InputType, Key, Role } from '@/shared/constants/htmlAttributes';

/** A dropdown: a trigger button and a listbox, with an optional search box, arrow keys, Enter and Escape. */
export function BaseSelect({
	options,
	value,
	onChange,
	label,
	placeholder,
	searchLabel,
	emptyText,
	searchable = false,
	disabled = false
}: {
	options: readonly BaseSelectOption[];
	value: string | undefined;
	onChange: (value: string) => void;
	label: string;
	placeholder: string;
	searchLabel: string;
	emptyText: string;
	searchable?: boolean;
	disabled?: boolean;
}) {
	const id = useId();
	const labelId = `${id}-label`;
	const valueId = `${id}-value`;
	const listId = `${id}-list`;
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState('');
	const [active, setActive] = useState(0);
	const [above, setAbove] = useState(false);
	const root = useRef<HTMLDivElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	const popup = useRef<HTMLDivElement>(null);
	const search = useRef<HTMLInputElement>(null);
	const list = useRef<HTMLUListElement>(null);

	const visible = filterSelectOptions(options, query);
	const activeIndex = Math.min(active, visible.length - 1);
	const activeOption = visible[activeIndex];
	const selected = options.find((option) => option.value === value);
	const optionId = (index: number) => `${id}-option-${index}`;

	const close = useCallback((returnFocus: boolean) => {
		setOpen(false);
		if (returnFocus) trigger.current?.focus();
	}, []);
	const closeOutside = useCallback(() => close(false), [close]);
	useOutsideClick(root, open, closeOutside);

	// Focus moves into the list on open; the list opens upwards when it does not fit below.
	useLayoutEffect(() => {
		if (!open) return;
		(search.current ?? list.current)?.focus();
		const anchor = root.current?.getBoundingClientRect();
		const height = popup.current?.getBoundingClientRect().height ?? 0;
		if (!anchor) return;
		const below = window.innerHeight - anchor.bottom;
		setAbove(height > below && anchor.top > below);
	}, [open]);

	function openList() {
		setQuery('');
		setActive(
			Math.max(
				0,
				options.findIndex((option) => option.value === value)
			)
		);
		setOpen(true);
	}

	function choose(option: BaseSelectOption) {
		onChange(option.value);
		close(true);
	}

	function blur(event: FocusEvent<HTMLDivElement>) {
		if (!root.current?.contains(event.relatedTarget)) close(false);
	}

	// A press on the popup's own padding must not blur the search box (that would close the list).
	function keepFocus(event: MouseEvent<HTMLDivElement>) {
		if (event.target === event.currentTarget) event.preventDefault();
	}

	function triggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
		if (event.key !== Key.ARROW_DOWN || open) return;
		event.preventDefault();
		openList();
	}

	function popupKeyDown(event: KeyboardEvent<HTMLDivElement>) {
		switch (event.key) {
			case Key.ARROW_DOWN:
				event.preventDefault();
				setActive(Math.max(0, Math.min(activeIndex + 1, visible.length - 1)));
				break;
			case Key.ARROW_UP:
				event.preventDefault();
				setActive(Math.max(activeIndex - 1, 0));
				break;
			case Key.ENTER:
				event.preventDefault();
				if (activeOption) choose(activeOption);
				break;
			case Key.ESCAPE:
				event.preventDefault();
				event.stopPropagation(); // a modal around the select must not close with it
				close(true);
				break;
		}
	}

	return (
		<div className={styles.select} ref={root} onBlur={blur}>
			<span id={labelId} className={styles.label}>
				{label}
			</span>
			<button
				ref={trigger}
				type={ButtonType.BUTTON}
				className={styles.trigger}
				disabled={disabled}
				aria-haspopup={AriaHasPopup.LISTBOX}
				aria-expanded={open}
				aria-controls={open ? listId : undefined}
				aria-labelledby={joinTokens(labelId, valueId)}
				onClick={() => (open ? close(false) : openList())}
				onKeyDown={triggerKeyDown}
			>
				{selected?.leading}
				<span id={valueId} className={selected ? styles.value : styles.placeholder}>
					{selected?.label ?? placeholder}
				</span>
				<BaseIcon name={IconName.CHEVRON} />
			</button>
			{open && (
				<div
					ref={popup}
					className={joinTokens(styles.popup, above ? styles.above : styles.below)}
					onKeyDown={popupKeyDown}
					onMouseDown={keepFocus}
				>
					{searchable && (
						<input
							ref={search}
							type={InputType.SEARCH}
							className={styles.search}
							aria-label={searchLabel}
							aria-controls={listId}
							aria-activedescendant={activeOption ? optionId(activeIndex) : undefined}
							placeholder={searchLabel}
							value={query}
							onChange={(event) => {
								setQuery(event.target.value);
								setActive(0);
							}}
						/>
					)}
					<ul
						ref={list}
						id={listId}
						role={Role.LISTBOX}
						className={styles.list}
						tabIndex={-1}
						aria-labelledby={labelId}
						aria-activedescendant={activeOption ? optionId(activeIndex) : undefined}
					>
						{visible.map((option, index) => (
							<li
								key={option.value}
								id={optionId(index)}
								role={Role.OPTION}
								aria-selected={option.value === value}
								className={
									index === activeIndex ? `${styles.option} ${styles.active}` : styles.option
								}
								onMouseDown={(event) => event.preventDefault()}
								onMouseEnter={() => setActive(index)}
								onClick={() => choose(option)}
							>
								{option.leading}
								<span className={styles.text}>
									<span>{option.label}</span>
									{option.description && (
										<span className={styles.description}>{option.description}</span>
									)}
								</span>
							</li>
						))}
					</ul>
					{visible.length === 0 && <p className={styles.empty}>{emptyText}</p>}
				</div>
			)}
		</div>
	);
}
