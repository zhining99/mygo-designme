package segmentedcontrol

import (
	"github.com/czn574775237/mygo-designme/tokens"
)

// StageProps is the settled upstream story: October 2026, the calendar view,
// the launch day on the 28th picked, and no motion.
func StageProps(t tokens.Theme) Props {
	_ = t
	return Props{
		Label: "View", As: Tabs, ID: "launch-view",
		Options: []Option{
			{Value: "list", Title: "List", Icon: "list"},
			{Value: "cal", Title: "Calendar", Icon: "cal"},
		},
		Value: string(ViewCal),
		Demo: &MonthDemo{
			Year: 2026, Month: 10, View: ViewCal, Day: 28, NoMotion: true,
			Events: []Event{
				{Day: 6, Name: "Kickoff", Time: "10:00"},
				{Day: 9, Name: "Brief review", Time: "14:00"},
				{Day: 14, Name: "Copy review", Time: "11:00"},
				{Day: 20, Name: "Design sign-off", Time: "16:00"},
				{Day: 26, Name: "QA pass", Time: "09:30"},
				{Day: 28, Name: "Pricing goes live", Time: "10:00", Launch: true},
			},
		},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
