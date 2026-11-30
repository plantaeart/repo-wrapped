export const REPO_URL = 'https://github.com/acme/rocket';

export const contributorsFixture = {
	repo: {
		ref: { provider: 'github', owner: 'acme', name: 'rocket' },
		description: 'Launch things',
		url: REPO_URL,
		defaultBranch: 'main',
		stars: 3,
		createdAt: '2020-01-01T00:00:00Z'
	},
	contributors: [
		{ id: '1', login: 'octocat', displayName: 'Octo Cat', avatarUrl: 'https://a/1', commits: 9 },
		{ id: '2', login: 'ada', displayName: 'Ada Lovelace', avatarUrl: 'https://a/2', commits: 5 },
		{ id: '3', login: 'octavia', displayName: 'Octavia', avatarUrl: 'https://a/3', commits: 2 }
	]
};

export const json = (body: unknown, init?: ResponseInit) =>
	new Response(JSON.stringify(body), init);
