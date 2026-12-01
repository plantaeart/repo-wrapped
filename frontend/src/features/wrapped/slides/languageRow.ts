/** One row of the language shares: what it is called, its share, how full its meter is and which palette variable colors it. */
export type LanguageRow = {
	name: string;
	percent: number;
	fraction: number;
	color: string;
	other: boolean;
};
