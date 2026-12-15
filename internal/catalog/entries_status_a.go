package catalog

import (
	delegationtree "github.com/czn574775237/mygo-designme/components/delegation-tree"
	"github.com/czn574775237/mygo-designme/components/trace-view"
	"github.com/czn574775237/mygo-designme/components/web-search"
)

// The first part of the agent-status group: the run's tree, its span
// waterfall and the searches behind its answer.
func init() {
	Register(Entry{Name: "delegation-tree", Title: "Delegation tree", Category: AgentStatus, Demo: delegationtree.Demo})
	Register(Entry{Name: "trace-view", Title: "Trace view", Category: AgentStatus, Demo: traceview.Demo})
	Register(Entry{Name: "web-search", Title: "Web search", Category: AgentStatus, Demo: websearch.Demo})
}
