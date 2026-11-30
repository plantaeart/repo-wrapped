import type { Highlight } from '@/shared/api/highlight';

const JSON_INDENT = 2;

export function PlaceholderSlide({ slide }: { slide: Highlight }) {
	return (
		<>
			<h2>{slide.kind}</h2>
			<pre>{JSON.stringify(slide.data, null, JSON_INDENT)}</pre>
		</>
	);
}
