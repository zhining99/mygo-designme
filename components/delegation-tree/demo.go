package delegationtree

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled first second of the run used by the gallery and
// static shots: the orchestrator has split off Research, both are running,
// and the branch has spent two cents.
func StageProps(t tokens.Theme) Props {
	return Props{
		Title:   "Redesign the pricing page",
		Seconds: 1,
		Settled: true,
		Root: Node{
			ID: "root", Name: "Orchestrator", Task: "Splitting the work", Status: Running,
			Icon: "spark", Cost: .002, Tokens: 100,
			Children: []Node{{
				ID: "res", Name: "Research", Task: "5 competitor pages", Status: Running,
				Color: "l", Icon: "globe", Cost: .014, Tokens: 245,
			}},
		},
	}
}

// Demo draws the settled upstream demo state.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
