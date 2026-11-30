/** Values of HTML/ARIA attributes, named so JSX carries no raw strings. */
export const InputType = {
	PASSWORD: 'password',
	RADIO: 'radio',
	SEARCH: 'search',
	URL: 'url'
} as const;
export const ButtonType = { BUTTON: 'button', SUBMIT: 'submit' } as const;
export const AriaLive = { POLITE: 'polite' } as const;
export const AutoComplete = { OFF: 'off' } as const;
export const Role = { RADIOGROUP: 'radiogroup' } as const;
export const AriaCurrent = { STEP: 'step', TRUE: 'true' } as const;
