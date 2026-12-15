package thinking

import "github.com/czn574775237/mygo-designme/tokens"

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, Props{
		Steps: []Step{
			{Key: "1", Label: "Open Pricing v4 in Figma", State: Done, Result: "6 frames", Time: "1.3s"},
			{Key: "2", Label: "Read the spacing tokens", State: Done, Result: "tokens.css, 9 spacing values", Time: "1.2s"},
			{Key: "3", Label: "Measure the plan cards", State: Done, Result: "Off the 8px grid", Time: "4.3s"},
			{Key: "4", Label: "Check text contrast", State: Done, Result: "All 14 text pairs pass AA", Time: "1.1s"},
			{Key: "5", Label: "Plan the fix", State: Done, Result: "About 3 minutes of work", Time: "1.2s"},
		},
		Running: false,
		Summary: "3 cards to fix, 2 changes planned",
	})
}
