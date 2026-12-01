package github

// queryCommitCount asks only how many commits a window holds (no nodes), plus the points left.
const queryCommitCount = `query CommitCount($owner: String!, $name: String!, $since: GitTimestamp, $until: GitTimestamp) {
  rateLimit { remaining resetAt cost }
  repository(owner: $owner, name: $name) {
    defaultBranchRef {
      target {
        ... on Commit {
          history(since: $since, until: $until) { totalCount }
        }
      }
    }
  }
}`
