/** Values of HTML/ARIA attributes, named so JSX carries no raw strings. */
export const InputType = {
	DATE: 'date',
	MONTH: 'month',
	PASSWORD: 'password',
	RADIO: 'radio',
	SEARCH: 'search',
	TEXT: 'text',
	URL: 'url'
} as const;
export const ButtonType = { BUTTON: 'button', SUBMIT: 'submit' } as const;
export const AriaLive = { POLITE: 'polite' } as const;
export const AutoComplete = { OFF: 'off' } as const;
export const Role = {
	ALERT: 'alert',
	LISTBOX: 'listbox',
	OPTION: 'option',
	METER: 'meter',
	PROGRESSBAR: 'progressbar',
	RADIOGROUP: 'radiogroup',
	STATUS: 'status'
} as const;
export const AriaHasPopup = { LISTBOX: 'listbox' } as const;
export const NO_ALT = '';
export const Key = {
	ARROW_DOWN: 'ArrowDown',
	ARROW_UP: 'ArrowUp',
	ENTER: 'Enter',
	ESCAPE: 'Escape'
} as const;
export const AriaCurrent = { STEP: 'step', TRUE: 'true' } as const;
