package domain

// JobEvent is one entry of a job's log. Seq starts at 1 and is assigned by the store.
// Count is the number of items fetched so far in Stage (0 when unknown); Result and Failure ride the terminal event.
type JobEvent struct {
	Seq     int
	Type    JobEventType
	Stage   JobStage
	Count   int
	Result  *Wrapped
	Failure *Failure
}
