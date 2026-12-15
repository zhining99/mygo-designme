package toolconnections

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled upstream demo state: five tools with their
// permissions, and three more that can be connected.
func StageProps(t tokens.Theme) Props {
	return Props{
		Tools: []Tool{
			{Key: "figma", Name: "Figma", Detail: "Read and edit frames", Brand: "figma", Permission: Ask},
			{Key: "github", Name: "GitHub", Detail: "designme/web, PRs only", Brand: "github", Permission: Off},
			{Key: "slack", Name: "Slack", Detail: "#design, #launch", Brand: "slack", Permission: Ask},
			{Key: "analytics", Name: "Analytics", Detail: "Read only, last 90 days", Icon: "db", Color: "t", Permission: Ask},
			{Key: "web", Name: "Web search", Detail: "Any public site", Icon: "globe", Color: "b", Permission: Allow},
		},
		Available: []Tool{
			{Key: "sheets", Name: "Google Sheets", Icon: "table", Color: "m"},
			{Key: "linear", Name: "Linear", Brand: "linear"},
			{Key: "gmail", Name: "Gmail", Brand: "gmail"},
		},
		OnTest:      func() {},
		OnReconnect: func(string) {},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
