import { Link } from 'react-router';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { Wrapped } from '@/shared/api/wrappedSchema';
import { AppRoute } from '@/shared/constants/appRoute';
import { useTranslate } from '@/shared/i18n/useTranslate';

/** Names the repository and the mode, and offers a new Wrapped. */
export function OutroSlide({ wrapped }: { wrapped: Wrapped }) {
	const t = useTranslate();
	const { owner, name } = wrapped.repo.ref;
	const repo = t('home.repoName', { owner, name });
	const login = wrapped.filter.login;
	return (
		<SlideFrame kind={SlideKind.OUTRO} title={t('home.title')}>
			<p className={text.caption}>
				{login === undefined
					? t('slides.outro.global', { repo })
					: t('slides.outro.user', { repo, login })}
			</p>
			<Link to={AppRoute.HOME}>{t('slides.outro.again')}</Link>
		</SlideFrame>
	);
}
