package domain

import "fmt"

// JobStage is the step of the analysis a running job is in.
type JobStage string

const (
	JobStageResolving    JobStage = "resolving"
	JobStageRepository   JobStage = "repository"
	JobStageCommits      JobStage = "commits"
	JobStagePullRequests JobStage = "pull_requests"
	JobStageLanguages    JobStage = "languages"
	JobStageAnalysing    JobStage = "analysing"
)

// JobStageValues lists every JobStage in execution order.
func JobStageValues() []JobStage {
	return []JobStage{
		JobStageResolving, JobStageRepository, JobStageCommits,
		JobStagePullRequests, JobStageLanguages, JobStageAnalysing,
	}
}

// ParseJobStage returns the JobStage spelled exactly s, or ErrUnknownJobStage.
func ParseJobStage(s string) (JobStage, error) {
	for _, v := range JobStageValues() {
		if string(v) == s {
			return v, nil
		}
	}
	return "", fmt.Errorf("%w: %q", ErrUnknownJobStage, s)
}
