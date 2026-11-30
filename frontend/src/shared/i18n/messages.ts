export const messages = {
	home: {
		title: 'Repo Wrapped',
		tagline: 'Your repository, wrapped.',
		urlLabel: 'Repository URL',
		urlPlaceholder: 'https://github.com/owner/name',
		submit: 'Load contributors',
		loading: 'Loading…',
		invalidUrl: 'Enter a repository URL such as https://github.com/owner/name.',
		retryIn: 'Retry in {seconds} s.',
		pickerTitle: 'Who is this Wrapped for?',
		global: 'Whole repository',
		searchLabel: 'Search contributors',
		searchPlaceholder: 'Search by name or login',
		repoName: '{owner}/{name}',
		contributorName: '{name} ({login})',
		avatarAlt: 'Avatar of {login}',
		commits: '{count} commits',
		start: 'Start',
		starting: 'Starting…',
		token: {
			label: 'GitHub token (optional)',
			help: 'Stored for this session only, sent with requests that start work, never shown back.',
			authRequired: 'GitHub needs a token for this repository.',
			clear: 'Clear token'
		}
	},
	problem: {
		route: {
			notFound: 'That page of the API does not exist.',
			methodNotAllowed: 'The API refused this kind of request.'
		},
		server: { internal: 'The server failed. Try again in a moment.' },
		repo: {
			url: {
				invalid: 'That is not a valid repository URL.',
				unsupported: 'Only GitHub repositories are supported.'
			},
			notFound: 'Repository not found.'
		},
		provider: {
			authRequired: 'GitHub needs a token to read this repository.',
			rateLimited: 'GitHub rate limit reached.',
			unavailable: 'GitHub is unavailable right now.'
		},
		request: {
			invalidBody: 'The request was malformed.',
			tooLarge: 'The request was too large.',
			invalidLogin: 'That contributor login is not valid.'
		},
		contributor: { notFound: 'Contributor not found in this repository.' },
		wrapped: { empty: 'There is nothing to wrap for this selection.' },
		job: {
			notFound: 'That Wrapped job does not exist.',
			capacity: 'The server is busy. Try again shortly.'
		},
		client: {
			invalidResponse: 'The server sent an answer the app cannot read.',
			network: 'The server cannot be reached.',
			cancelled: 'The job was cancelled.'
		}
	},
	wrapped: {
		title: 'Wrapped {id}',
		backHome: 'Back to home',
		partial: 'Only the most recent activity was analysed.'
	},
	stage: {
		connecting: 'Connecting…',
		resolving: 'Finding the repository…',
		repository: 'Reading the repository…',
		commits: 'Reading commits…',
		pull_requests: 'Reading pull requests…',
		languages: 'Reading languages…',
		analysing: 'Analysing…'
	},
	player: {
		progress: 'Story progress',
		segment: 'Slide {n} of {total}',
		previous: 'Previous slide',
		next: 'Next slide',
		pause: 'Pause',
		resume: 'Resume',
		replay: 'Replay',
		close: 'Close'
	},
	notFound: {
		title: 'Page not found',
		home: 'Back to home'
	}
} as const;
