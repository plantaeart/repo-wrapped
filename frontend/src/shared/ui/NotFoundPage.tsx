import { Link } from 'react-router';
import { AppRoute } from '@/shared/constants/appRoute';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function NotFoundPage() {
	const t = useTranslate();
	return (
		<main>
			<h1>{t('notFound.title')}</h1>
			<Link to={AppRoute.HOME}>{t('notFound.home')}</Link>
		</main>
	);
}
