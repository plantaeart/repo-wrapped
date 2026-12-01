import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import type { WrappedPeriod } from '@/shared/api/wrappedPeriod';
import { startWrapped } from '@/shared/api/startWrapped';
import { wrappedPath } from '@/shared/constants/appRoute';

/** Starts a job for `repoUrl` (an empty login means the whole repository; no period means all time) and opens its page. */
export function useStartWrapped(repoUrl: string) {
	const navigate = useNavigate();
	return useMutation({
		mutationFn: ({ login, period }: { login: string; period?: WrappedPeriod }) =>
			startWrapped(repoUrl, login, period),
		onSuccess: ({ id }) => navigate(wrappedPath(id))
	});
}
