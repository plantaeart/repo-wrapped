/** What a piece of debris stands for: a line added or a line deleted. */
export const ImpactKind = {
	ADDITION: 'addition',
	DELETION: 'deletion'
} as const;

export type ImpactKind = (typeof ImpactKind)[keyof typeof ImpactKind];
