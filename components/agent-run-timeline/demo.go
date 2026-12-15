package agentruntimeline

import "github.com/czn574775237/mygo-designme/tokens"

// DemoSteps is the upstream demo run: eight steps, one failed test run and
// its retry.
func DemoSteps() []Step {
	return []Step{
		{Label: "Plan the change", Icon: "brain", Kind: Model, Start: 0, Duration: 1.6, Cost: 0.03},
		{Label: "Read 6 files", Icon: "file", Kind: Tool, Start: 1.6, Duration: 2.2, Cost: 0.02},
		{Label: "Search Figma", Brand: "figma", Kind: App, Start: 1.9, Duration: 1.4, Cost: 0.01},
		{Label: "Edit PricingCard", Icon: "edit", Kind: Model, Start: 4, Duration: 2.4, Cost: 0.06},
		{Label: "Run tests", Icon: "term", Kind: Tool, Start: 6.5, Duration: 1.5, Cost: 0.01, Failed: true, Tag: "2 failed", Note: "2 tests failed"},
		{Label: "Run tests again", Icon: "refresh", Kind: Tool, Start: 8.1, Duration: 1.9, Cost: 0.01, Retry: true},
		{Label: "Open a PR on GitHub", Brand: "github", Kind: App, Start: 10.1, Duration: 1, Cost: 0.02},
		{Label: "Post to Slack", Brand: "slack", Kind: App, Start: 11.1, Duration: 0.6, Cost: 0.01},
	}
}

// StageProps is the settled upstream demo state: the run 1.2 seconds in,
// with Plan the change at work and one step started.
func StageProps(t tokens.Theme) Props {
	return Props{
		Title:   "Run 4821, update the pricing page",
		Steps:   DemoSteps(),
		Time:    1.2,
		Running: true,
		Span:    12,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
