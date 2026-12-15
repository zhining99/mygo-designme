package runcost

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled upstream demo state: a fresh run before it
// starts, with the pause cap on at 90%.
func StageProps(t tokens.Theme) Props {
	return Props{
		Used:     0,
		Budget:   2000,
		CapAt:    90,
		Status:   Idle,
		OnAction: func() {},
		Rows: []Row{
			{Label: "Input tokens", Value: 0},
			{Label: "Output tokens", Value: 0},
			{Label: "Tool calls", Value: 0},
		},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
