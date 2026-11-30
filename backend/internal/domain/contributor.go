package domain

// Contributor is a person who committed; ID is the lowercase login.
type Contributor struct {
	ID          string
	Login       string
	DisplayName string
	AvatarURL   string
	Commits     int
}
