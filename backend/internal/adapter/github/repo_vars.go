package github

import (
	"repowrapped/internal/constants"
	"repowrapped/internal/domain"
)

func repoVars(ref domain.RepoRef) map[string]any {
	return map[string]any{"owner": ref.Owner, "name": ref.Name}
}

// pageVars adds the page size and the cursor (null for the first page).
func pageVars(ref domain.RepoRef, after string) map[string]any {
	vars := repoVars(ref)
	vars["first"] = constants.GitHubPageSize
	var cursor any
	if after != "" {
		cursor = after
	}
	vars["after"] = cursor
	return vars
}
