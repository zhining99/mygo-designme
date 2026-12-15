package searchinput

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled upstream demo state: the idle field with its
// shortcut and the three recent searches.
func StageProps(t tokens.Theme) Props {
	return Props{
		Open: true,
		Items: []Item{
			{Icon: "figma", Label: "Pricing v4", Source: "Figma"},
			{Icon: "figma", Label: "Pricing mobile", Source: "Figma"},
			{Icon: "file-text", Label: "Pricing research notes", Source: "Notion"},
			{Icon: "code", Label: "PricingCard.tsx", Source: "GitHub"},
			{Icon: "figma", Label: "Checkout flow", Source: "Figma"},
			{Icon: "file-text", Label: "Brand voice guide", Source: "Notion"},
			{Icon: "code", Label: "tokens.css", Source: "GitHub"},
		},
		Sources: []Source{
			{Key: "figma", Label: "Figma", Icon: "figma"},
			{Key: "notion", Label: "Notion", Icon: "file-text"},
			{Key: "github", Label: "GitHub", Icon: "code"},
		},
		Recent:       []string{"pricing contrast", "checkout copy", "tokens"},
		Placeholder:  "Search frames, files and docs",
		Shortcut:     "⌘K",
		ResultsLabel: "Results",
		EmptyLabel:   "No matches. Press Enter to ask the agent",
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
