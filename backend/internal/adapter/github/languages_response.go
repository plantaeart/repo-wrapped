package github

type languagesResponse struct {
	Repository struct {
		Languages struct {
			Edges []struct {
				Size int64 `json:"size"`
				Node struct {
					Name string `json:"name"`
				} `json:"node"`
			} `json:"edges"`
		} `json:"languages"`
	} `json:"repository"`
}
