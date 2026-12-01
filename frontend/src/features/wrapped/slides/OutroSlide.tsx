import { RepoName } from '@/features/home/components/RepoName';
import { RecapChip } from '@/features/wrapped/slides/parts/RecapChip';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import { AppRoute } from '@/shared/constants/appRoute';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { BaseLinkButton } from '@/shared/ui/base/BaseLinkButton';

/** Names the repository again as a reminder, recaps every highlight, and offers another Wrapped. */
export function OutroSlide({ context, recap }: SlideTextProps<null>) {
	const t = useTranslate();
	const { owner, name } = context.repo.ref;
	const login = context.login;
	return (
		<SlideFrame kind={SlideKind.OUTRO} title={t('home.title')}>
			<p className={text.caption}>{t('slides.outro.lead')}</p>
			<RepoName owner={owner} name={name} large />
			<p className={text.caption}>
				{login === undefined ? t('slides.outro.global') : t('slides.outro.user', { login })}
			</p>
			{recap.length > 0 && (
				<ul className={text.recapList} aria-label={t('slides.outro.recapTitle')}>
					{recap.map((entry, index) => (
						<RecapChip key={entry.label} entry={entry} index={index} />
					))}
				</ul>
			)}
			<BaseLinkButton to={AppRoute.HOME}>{t('slides.outro.again')}</BaseLinkButton>
		</SlideFrame>
	);
}
