package catalog

import (
	"github.com/czn574775237/mygo-designme/components/step-loader"
	"github.com/czn574775237/mygo-designme/components/thinking-states"
)

func init() {
	Register(Entry{
		Name:     "step-loader",
		Title:    "Step loader",
		Category: AgentStatus,
		Demo:     steploader.Demo,
	})
	Register(Entry{
		Name:     "thinking-states",
		Title:    "Thinking states",
		Category: AgentStatus,
		Demo:     thinkingstates.Demo,
	})
}
