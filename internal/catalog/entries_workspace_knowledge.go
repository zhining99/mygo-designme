package catalog

import (
	"github.com/czn574775237/mygo-designme/components/knowledge-sources"
	"github.com/czn574775237/mygo-designme/components/team-memory"
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/czn574775237/mygo-designme/components/tool-connections"
)

// The workspace knowledge group: memory, tools and knowledge sources.
func init() {
	add := func(name, title string, category Category, demo func(t tokens.Theme)) {
		Register(Entry{Name: name, Title: title, Category: category, Demo: demo})
	}
	add("team-memory", "Team memory", Workspace, teammemory.Demo)
	add("tool-connections", "Tools and connections", Workspace, toolconnections.Demo)
	add("knowledge-sources", "Knowledge sources", Workspace, knowledgesources.Demo)
}
