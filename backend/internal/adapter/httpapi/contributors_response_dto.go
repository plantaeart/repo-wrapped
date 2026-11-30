package httpapi

import "repowrapped/internal/domain"

// ContributorsResponseDTO is the answer of GET /repos/contributors.
type ContributorsResponseDTO struct {
	Repo         domain.Repository `json:"repo"`
	Contributors []ContributorDTO  `json:"contributors"`
}
