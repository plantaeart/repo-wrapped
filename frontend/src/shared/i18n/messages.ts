export const messages = {
	home: {
		title: 'Repo Wrapped',
		hero: {
			lead: 'Your Repo,',
			accent: 'Wrapped',
			tagline: 'Paste a GitHub repository and watch its story unfold.'
		},
		pills: {
			streak: 'Longest streak',
			busiest: 'Busiest day',
			chronotype: 'Night owl or early bird'
		},
		urlLabel: 'Repository URL',
		urlPlaceholder: 'https://github.com/owner/name',
		submit: 'Load',
		loading: 'Loading…',
		invalidUrl: 'Enter a repository URL such as https://github.com/owner/name.',
		retryIn: 'Retry in {seconds} s.',
		contributorLabel: 'Wrapped for',
		selectPlaceholder: 'Load a repository first',
		global: 'Whole repository',
		searchLabel: 'Search contributors',
		searchPlaceholder: 'Search by name or login',
		noMatch: 'No contributor matches.',
		repoName: '{owner}/{name}',
		repoSeparator: '/',
		contributorName: '{name} ({login})',
		avatarAlt: 'Avatar of {login}',
		commits: '{count} commits',
		start: 'Wrap it',
		starting: 'Starting…',
		period: {
			label: 'Period',
			all: 'All time',
			year: 'Year',
			month: 'Month',
			custom: 'Custom range',
			from: 'From',
			to: 'To',
			invalid: 'Pick a complete period that does not start after it ends.'
		},
		token: {
			label: 'GitHub token (optional)',
			title: 'GitHub token',
			open: 'Set a GitHub token',
			close: 'Close',
			help: 'Stored for this session only, sent with requests that start work, never shown back.',
			authRequired: 'GitHub needs a token for this repository.',
			clear: 'Clear token',
			show: 'Show token',
			hide: 'Hide token',
			validate: 'Validate'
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
			invalidLogin: 'That contributor login is not valid.',
			invalidPeriod: 'That period is not valid.'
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
		progressTitle: 'Wrapping your repository',
		progressLabel: 'Progress',
		countLabel: 'Commits fetched',
		count: '{current} / {total}',
		countPercent: '{value}%',
		counting: { commits: 'Counting commits…', pull_requests: 'Counting pull requests…' },
		failureTitle: 'We could not wrap this repository',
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
	slides: {
		intro: {
			global: 'The story of {repo}',
			user: '{login}, this is your story in {repo}'
		},
		period: {
			range: '{from} – {to}',
			since: 'Since {from}',
			until: 'Until {to}'
		},
		outro: {
			lead: 'That was',
			global: 'wrapped.',
			user: 'wrapped for you, {login}.',
			again: 'Wrap another repository',
			recapTitle: 'Your Wrapped in numbers'
		},
		recap: {
			commits: 'commits',
			topContributor: 'top contributor',
			rank: 'your rank',
			busiestDay: 'busiest day',
			streak: 'day streak',
			peakHour: 'peak hour',
			biggestCommit: 'lines in the biggest commit',
			medianMerge: 'median time to merge',
			mergedRequests: 'pull requests merged',
			topLanguage: 'top language'
		},
		percent: '{value}%',
		overview: {
			commits: 'commits',
			additions: 'lines added',
			deletions: 'lines removed',
			contributors: 'contributors',
			share: 'of all commits are yours'
		},
		topContributors: {
			title: 'Top contributors',
			total: 'contributors',
			entry: '{name}: {count} commits',
			rank: 'You rank {rank} of {total} contributors'
		},
		busiestDay: { title: 'The busiest day', commits: 'commits in a single day' },
		longestStreak: {
			title: 'The longest streak',
			days: 'days in a row',
			range: '{start} to {end}'
		},
		activityClock: {
			title: 'Around the clock',
			peakLabel: 'peak hour',
			peakValue: '{hour}:00 UTC',
			peak: 'Most active at {hour}:00 UTC',
			bar: '{hour}:00 UTC, {count} commits',
			chronotype: { early_bird: 'Early bird', day_walker: 'Day walker', night_owl: 'Night owl' }
		},
		biggestCommit: {
			title: 'The biggest commit',
			added: 'lines added',
			removed: 'lines removed',
			shaLabel: 'commit',
			author: 'by {author}',
			lines: '{additions} added, {deletions} removed',
			sha: 'Commit {sha}'
		},
		pullRequests: {
			title: 'Pull requests',
			opened: 'opened',
			merged: 'merged',
			median: 'Median time to merge: {duration}',
			medianLabel: 'median time to merge'
		},
		languages: { title: 'Languages', other: 'Other', top: '% {name}' }
	},
	duration: {
		minutes: { one: '{count} minute', other: '{count} minutes' },
		hours: { one: '{count} hour', other: '{count} hours' },
		days: { one: '{count} day', other: '{count} days' }
	},
	durationUnit: {
		minutes: { one: 'minute', other: 'minutes' },
		hours: { one: 'hour', other: 'hours' },
		days: { one: 'day', other: 'days' }
	},
	notFound: {
		title: 'Page not found',
		home: 'Back to home'
	}
} as const;
