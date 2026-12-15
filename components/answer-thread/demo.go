package answerthread

import (
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

const demoPrompt = "Which pricing frame should we ship?"

var demoThoughts = []string{
	"Compared the two pricing frames at 1440.",
	"Checked the CTA label and the plan order.",
	"Read the budget from the last run.",
}

var demoTools = []Tool{
	{Key: "frame", Icon: "frame", Name: "Read frame", Args: "Pricing / Desktop"},
	{Key: "variants", Icon: "search", Name: "Compare variants", Args: "cta · 2 frames"},
	{Key: "audit", Icon: "radar", Name: "Run contrast audit", Args: "4 pair checks", Running: true},
}

var demoDecisions = []string{
	"Read the pricing frame",
	"Compared CTA variants",
	"Kept the annual toggle",
}

var demoAnswer = []string{
	"Ship Pricing / Desktop. Its CTA reads clearly at a glance, and the annual toggle sits above the fold [1].",
	"Keep the plan order as it is; moving Enterprise lower only helps once the team badge ships.",
}

var demoSources = []string{
	"Pricing v4",
	"Brand review",
	"Figma comments",
}

// StageProps is the settled complete turn shared by the gallery and shots: a
// question with one attachment, a finished answer, and one tool call still
// running with its live clock.
func StageProps(t tokens.Theme) Props {
	return Props{
		Prompt:     demoPrompt,
		Attachment: "Pricing / Desktop",
		Model:      "Sonnet 5.5",
		Meta:       "1.8s · 2,140 tokens",
		Thoughts:   demoThoughts,
		ThoughtFor: 4,
		Tools:      demoTools,
		Decisions:  demoDecisions,
		Answer:     demoAnswer,
		Citation:   1,
		Sources:    demoSources,
		Elapsed:    2,
		Live: &Live{
			ThinkingOpen:  ui.NewSignal(false),
			CitationHover: ui.NewSignal(0),
			Elapsed:       ui.NewSignal(2),
		},
	}
}

// Demo renders the settled complete turn, top to bottom.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
