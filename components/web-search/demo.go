package websearch

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled upstream demo: the first search is still running,
// so the trail is one open header and one query with its Searching status.
func StageProps(t tokens.Theme) Props {
	return Props{
		Bare: true,
		Queries: []WebQuery{{
			Key:    "a",
			Query:  "stripe usage based billing limits 2026 enterprise tier",
			Status: Searching,
		}},
	}
}

// Demo draws the settled upstream demo state.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
