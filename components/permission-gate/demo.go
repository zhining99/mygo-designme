package permissiongate

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the accepted asking state, shared by the gallery and shots.
func StageProps(t tokens.Theme) Props {
	return Props{
		Title:    "Allow the agent to edit Figma?",
		Subtitle: "It needs this to apply the pricing fixes",
		Scopes: []Scope{
			{Key: "read", Label: "Read frames", Detail: "Pricing, Checkout"},
			{Key: "edit", Label: "Edit frames", Detail: "Only on a new page"},
			{Key: "publish", Label: "Publish library", Detail: "Affects 4 other files", Risk: "Risky", RiskDetail: "Checkout, Marketing site, Email kit and Docs use this library"},
		},
		Value:    []string{"read", "edit"},
		Duration: "This task",
		DurationDetails: map[string]string{
			"This task": "Until the pricing fixes are done",
			"Today":     "Until midnight",
			"Always":    "Until you revoke it",
		},
		DeclineLabel:    "Not now",
		DeclinedTitle:   "The agent will skip the Figma edits",
		DeclinedDetail:  "It will list the fixes in chat instead",
		DeclinedSummary: "Nothing allowed in Figma",
	}
}

// GalleryDemo builds the asking state of upstream permission-gate.html's
// preview before its scripted story runs: Read frames and Edit frames ticked,
// Publish library left off with its Risky tag. Copy is transcribed from
// components/permission-gate.md's example (MIT licensed upstream demo code).
func GalleryDemo(t tokens.Theme) {
	New(t, StageProps(t))
}
