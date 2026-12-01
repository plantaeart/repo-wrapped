import type { SlideBuilder } from '@/features/wrapped/slides/slideBuilder';
import type { SlideDefinition } from '@/features/wrapped/slides/slideDefinition';
import type { SlideKind } from '@/features/wrapped/slides/slideKind';

/**
 * Binds a definition to its kind. The data is typed by the generated contract and narrowed by `kind` where a
 * highlight is read, so the cast of `data` to `D` here is the one place the payload type is taken on trust.
 */
export function defineSlide<D>(kind: SlideKind, definition: SlideDefinition<D>): SlideBuilder {
	const { Text } = definition;
	return {
		build: (data, context, recap) => ({
			kind,
			transition: definition.transition,
			node: <Text data={data as D} context={context} recap={recap} />,
			scene: definition.scene(data as D, context)
		}),
		recap: (data, context) => definition.recap(data as D, context)
	};
}
