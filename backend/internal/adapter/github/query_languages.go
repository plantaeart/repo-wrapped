package github

const queryLanguages = `query Languages($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    languages(first: 20, orderBy: {field: SIZE, direction: DESC}) {
      edges { size node { name } }
    }
  }
}`
