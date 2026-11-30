package github

const queryRepository = `query Repository($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    name
    description
    createdAt
    stargazerCount
    url
    owner { login }
    defaultBranchRef { name }
  }
}`
