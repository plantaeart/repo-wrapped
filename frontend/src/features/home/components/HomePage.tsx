import { useTranslate } from '@/shared/i18n/useTranslate';

export function HomePage() {
	const t = useTranslate();
	return (
		<main>
			<h1>{t('home.title')}</h1>
			<p>{t('home.tagline')}</p>
		</main>
	);
}
