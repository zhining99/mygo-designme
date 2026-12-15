package decisionprompt

import "github.com/czn574775237/mygo-designme/tokens"

// Questions is the upstream demo's three questions before a redesign.
var Questions = []Question{
	{Question: "Which frames should the agent redesign?", Label: "Frames", Options: []Option{
		{Label: "Pricing only", Detail: "1 frame"},
		{Label: "Pricing and checkout", Detail: "3 frames"},
		{Label: "The whole flow", Detail: "9 frames"},
	}},
	{Question: "How bold can the changes be?", Label: "Scope", Options: []Option{
		{Label: "Polish spacing and type", Detail: "Safe"},
		{Label: "Rework the layout", Detail: "Medium"},
		{Label: "Fresh direction", Detail: "Bold"},
	}},
	{Question: "Where should the result go?", Label: "Output", Options: []Option{
		{Label: "New Figma page", Detail: "Keeps the original"},
		{Label: "Branch in the repo", Detail: "Opens a PR"},
		{Label: "Both", Detail: "Recommended"},
	}},
}

// StageProps is the settled first-question state shared by the gallery and
// shots.
func StageProps(t tokens.Theme) Props {
	return Props{
		Questions:  Questions,
		StartLabel: "Starting the redesign",
	}
}

// Demo builds the first question of upstream decision-prompt.html's preview.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
