import styles from '@/features/wrapped/slides/IntroSlide.module.css';
import { SlideFrame } from '@/features/wrapped/slides/SlideFrame';
import text from '@/features/wrapped/slides/SlideText.module.css';
import { SlideKind } from '@/features/wrapped/slides/slideKind';
import type { Wrapped } from '@/shared/api/wrappedSchema';
import { AVATAR_PATH_SUFFIX } from '@/shared/constants/slides';
import { useTranslate } from '@/shared/i18n/useTranslate';

const avatarUrl = (repoUrl: string, login: string): string =>
	`${new URL(repoUrl).origin}/${encodeURIComponent(login)}${AVATAR_PATH_SUFFIX}`;

/** Greets the contributor by name and avatar, or names the repository for a global Wrapped. */
export function IntroSlide({ wrapped }: { wrapped: Wrapped }) {
	const t = useTranslate();
	const { owner, name } = wrapped.repo.ref;
	const repo = t('home.repoName', { owner, name });
	const login = wrapped.filter.login;
	return (
		<SlideFrame kind={SlideKind.INTRO} title={t('home.title')}>
			{login === undefined ? (
				<p className={text.caption}>{t('slides.intro.global', { repo })}</p>
			) : (
				<>
					<img
						className={styles.avatar}
						src={avatarUrl(wrapped.repo.url, login)}
						alt={t('home.avatarAlt', { login })}
					/>
					<p className={text.caption}>{t('slides.intro.user', { login, repo })}</p>
				</>
			)}
		</SlideFrame>
	);
}
