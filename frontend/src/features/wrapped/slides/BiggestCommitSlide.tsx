import { SceneDrawn } from '@/features/wrapped/slides/parts/SceneDrawn';
import { StatChip } from '@/features/wrapped/slides/parts/StatChip';
import { StatChips } from '@/features/wrapped/slides/parts/StatChips';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import type { components } from '@/shared/api/schema';
import { SHORT_SHA_LENGTH } from '@/shared/constants/slides';
import { avatarUrl } from '@/shared/format/avatarUrl';
import { formatNumber } from '@/shared/format/formatNumber';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { ContributorBadge } from '@/shared/ui/ContributorBadge';

/** The headline, who wrote it and the short sha; the impact draws the lines, the page states them. */
export function BiggestCommitSlide({
	data,
	context
}: SlideTextProps<components['schemas']['BiggestCommitData']>) {
	const t = useTranslate();
	return (
		<SlideFrame kind={SlideKind.BIGGEST_COMMIT} title={t('slides.biggestCommit.title')}>
			<p className={text.caption}>{data.headline}</p>
			<ContributorBadge
				name={data.author}
				avatarSrc={data.authorLogin ? avatarUrl(context.repo.url, data.authorLogin) : undefined}
			/>
			<SceneDrawn>
				<StatChips>
					<StatChip label={t('slides.biggestCommit.added')} value={formatNumber(data.additions)} />
					<StatChip
						label={t('slides.biggestCommit.removed')}
						value={formatNumber(data.deletions)}
					/>
				</StatChips>
			</SceneDrawn>
			<StatChips>
				<StatChip
					label={t('slides.biggestCommit.shaLabel')}
					value={data.sha.slice(0, SHORT_SHA_LENGTH)}
				/>
			</StatChips>
		</SlideFrame>
	);
}
