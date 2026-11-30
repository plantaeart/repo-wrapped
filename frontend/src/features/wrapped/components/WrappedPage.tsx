import { useParams } from 'react-router';
import { WRAPPED_ID_PARAM } from '@/shared/constants/appRoute';
import { useTranslate } from '@/shared/i18n/useTranslate';

export function WrappedPage() {
	const t = useTranslate();
	const id = useParams()[WRAPPED_ID_PARAM] ?? '';
	return (
		<main>
			<h1>{t('wrapped.title', { id })}</h1>
		</main>
	);
}
