package composer

import "github.com/czn574775237/mygo-designme/tokens"

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	bubbles := []Bubble{
		{
			Role:        "user",
			Text:        "Tighten the spacing on the plan cards",
			Attachments: []Attachment{{Key: "frame", Label: "Pricing / Desktop", Icon: "clip", Status: StatusReady}},
		},
	}
	if t.Style != tokens.Blueprint {
		bubbles = append(bubbles, Bubble{Role: "agent", Text: "On it. I'll make the changes on a new page in Pricing v4."})
	}
	New(t, Props{
		Contexts:    []Option{{Value: "v4", Label: "Pricing v4", Icon: "frame"}},
		Context:     "v4",
		Mode:        "edit",
		ShowDictate: true,
		Bubbles:     bubbles,
	})
}
