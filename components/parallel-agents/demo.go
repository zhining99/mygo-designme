package parallelagents

import (
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

// Upstream settled demo data: components/parallel-agents.md:69-73 and the
// finished state of the preview.
var demoLanes = []AgentLane{
	{
		Key: "researcher", Name: "Researcher", Icon: "search", Tone: ToneBlue,
		Status: LaneDone, Activity: "Noted 3 patterns", Steps: 3, Done: 3, Progress: 1,
		Log: []LogEntry{
			{Text: "Read stripe.com/pricing", Time: "2s"},
			{Text: "Read linear.app/pricing", Time: "3s"},
			{Text: "Noted 3 patterns", Time: "4s"},
		},
	},
	{
		Key: "designer", Name: "Designer", Icon: "palette", Tone: TonePurple,
		Status: LaneDone, Activity: "Exported 4 frames", Steps: 3, Done: 3, Progress: 1,
		Log: []LogEntry{
			{Text: "Made 3 card variants", Time: "10s"},
			{Text: "Applied spacing tokens", Time: "11s"},
			{Text: "Exported 4 frames", Time: "12s"},
		},
	},
	{
		Key: "reviewer", Name: "Reviewer", Icon: "eye", Tone: ToneGreen,
		Status: LaneDone, Activity: "Approved", Steps: 3, Done: 3, Progress: 1,
		Log: []LogEntry{
			{Text: "Contrast passes AA", Time: "18s"},
			{Text: "Fixed 2 lines of copy", Time: "19s"},
			{Text: "Approved", Time: "20s"},
		},
	},
}

// StageProps is the accepted finished run used by the gallery and shots.
func StageProps(t tokens.Theme) Props {
	paused := ui.NewSignal(false)
	return Props{
		Lanes:          demoLanes,
		Seconds:        21,
		Relayed:        []string{"researcher>designer", "designer>reviewer"},
		OnPausedChange: paused.Set,
		Settled:        true,
	}
}

// GalleryDemo is the settled upstream preview: all three agents finished,
// with Pause all gone and the two hand-offs already delivered.
func GalleryDemo(t tokens.Theme) {
	New(t, StageProps(t))
}
