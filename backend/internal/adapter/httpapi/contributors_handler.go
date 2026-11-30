package httpapi

import (
	"net/http"
	"strconv"

	"repowrapped/internal/app"
	"repowrapped/internal/constants"
)

// ContributorsHandler lists the top contributors of the repository named by the `url` query.
// Reading the repository first proves it exists and is readable.
func ContributorsHandler(providers *app.ProviderRegistry, problems *ProblemMapper) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		provider, ref, err := providers.Resolve(r.URL.Query().Get(constants.QueryURL))
		if err != nil {
			problems.Write(w, err)
			return
		}
		creds := providerCredentials(r)
		repo, err := provider.Repository(r.Context(), ref, creds)
		if err != nil {
			problems.Write(w, err)
			return
		}
		contributors, err := provider.TopContributors(r.Context(), ref, creds, contributorLimit(r))
		if err != nil {
			problems.Write(w, err)
			return
		}
		body := ContributorsResponseDTO{Repo: repo, Contributors: make([]ContributorDTO, 0, len(contributors))}
		for _, c := range contributors {
			body.Contributors = append(body.Contributors, newContributorDTO(c))
		}
		WriteJSON(w, http.StatusOK, body)
	})
}

// contributorLimit reads `limit`: absent or not a number gives the default, the rest is clamped to 1..max.
func contributorLimit(r *http.Request) int {
	limit, err := strconv.Atoi(r.URL.Query().Get(constants.QueryLimit))
	if err != nil {
		return constants.DefaultContributorLimit
	}
	return min(max(limit, 1), constants.MaxContributorLimit)
}
