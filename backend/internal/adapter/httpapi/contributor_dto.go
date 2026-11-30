package httpapi

import "repowrapped/internal/domain"

// ContributorDTO is the wire shape of a contributor.
type ContributorDTO struct {
	ID          string `json:"id"`
	Login       string `json:"login"`
	DisplayName string `json:"displayName"`
	AvatarURL   string `json:"avatarUrl"`
	Commits     int    `json:"commits"`
}

func newContributorDTO(c domain.Contributor) ContributorDTO {
	return ContributorDTO{ID: c.ID, Login: c.Login, DisplayName: c.DisplayName, AvatarURL: c.AvatarURL, Commits: c.Commits}
}
