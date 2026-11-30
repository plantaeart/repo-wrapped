import { Route, Routes } from 'react-router';
import { HomePage } from '@/features/home/components/HomePage';
import { WrappedPage } from '@/features/wrapped/components/WrappedPage';
import { AppRoute } from '@/shared/constants/appRoute';
import { NotFoundPage } from '@/shared/ui/NotFoundPage';

export function AppRoutes() {
	return (
		<Routes>
			<Route path={AppRoute.HOME} element={<HomePage />} />
			<Route path={AppRoute.WRAPPED} element={<WrappedPage />} />
			<Route path={AppRoute.NOT_FOUND} element={<NotFoundPage />} />
		</Routes>
	);
}
