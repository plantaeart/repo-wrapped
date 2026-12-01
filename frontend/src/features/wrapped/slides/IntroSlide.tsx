import { DecodeName } from '@/features/wrapped/slides/parts/DecodeName';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { SlideTextProps } from '@/features/wrapped/slides/slideTextProps';
import { avatarUrl } from '@/shared/format/avatarUrl';
import { useTranslate } from '@/shared/i18n/useTranslate';
import { ContributorBadge } from '@/shared/ui/ContributorBadge';

/** Greets the contributor by name and picture, then decodes the repository name, centered. */
export function IntroSlide({ context }: SlideTextProps<null>) {
	const t = useTranslate();
	const { owner, name } = context.repo.ref;
	const repo = t('home.repoName', { owner, name });
	const login = context.login;
	return (
		<SlideFrame kind={SlideKind.INTRO} title={t('home.title')} centered>
			{login !== undefined && (
				<ContributorBadge name={login} avatarSrc={avatarUrl(context.repo.url, login)} large />
			)}
			<p className={text.caption}>
				{login === undefined
					? t('slides.intro.global', { repo })
					: t('slides.intro.user', { login, repo })}
			</p>
			{context.period && <p className={text.caption}>{context.period}</p>}
			<DecodeName owner={owner} name={name} />
		</SlideFrame>
	);
}
