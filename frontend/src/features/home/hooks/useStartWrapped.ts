import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { startWrapped } from '@/shared/api/startWrapped';
import { wrappedPath } from '@/shared/constants/appRoute';

/** Starts a job for `repoUrl` (an empty login means the whole repository) and opens its page. */
export function useStartWrapped(repoUrl: string) {
	const navigate = useNavigate();
	return useMutation({
		mutationFn: (login: string) => startWrapped(repoUrl, login),
		onSuccess: ({ id }) => navigate(wrappedPath(id))
	});
}
