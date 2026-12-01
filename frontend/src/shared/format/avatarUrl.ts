import { AVATAR_PATH_SUFFIX } from '@/shared/constants/slides';

/** The profile picture of a login on the provider host of the repository, e.g. `https://github.com/ada.png`. */
export const avatarUrl = (repoUrl: string, login: string): string =>
	`${new URL(repoUrl).origin}/${encodeURIComponent(login)}${AVATAR_PATH_SUFFIX}`;
