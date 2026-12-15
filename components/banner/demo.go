package banner

import (
	"github.com/czn574775237/mygo-designme/tokens"
)

// StageProps is the settled upstream demo: the accent banner with the layers
// drawing, its eyebrow, title, text, primary action and quieter link.
func StageProps(t tokens.Theme) Props {
	return Props{
		Width:       440,
		Stacked:     true,
		Tone:        Accent,
		Art:         Layers,
		Eyebrow:     "New",
		Title:       "Memory that carries across threads",
		Description: "Agents keep what they learn about your project, so you only explain things once.",
		Action:      &Action{Label: "Turn on memory", OnClick: func() {}},
		Secondary:   &Action{Label: "What it keeps", OnClick: func() {}},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
