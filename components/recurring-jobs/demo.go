package recurringjobs

import (
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

// Runs is upstream's demo list: a weekly design QA, a token sync with an
// expired token, and a competitor price check.
func Runs() []Run {
	return []Run{
		{Key: "qa", Name: "Weekly design QA", Schedule: "Mondays at 9:00", Next: "Next in 2 days",
			Result: Passed, Ago: "5 days ago", Icon: "palette", Color: "l"},
		{Key: "tokens", Name: "Sync tokens from Figma", Schedule: "Every day at 8:00", Next: "Next in 17h",
			Result: Failed, Error: "Figma token expired", Fix: "Reconnect Figma", Brand: "figma", Icon: "layers"},
		{Key: "price", Name: "Competitor price check", Schedule: "Fridays at 17:00", Next: "Next in 6 days",
			Result: Passed, Ago: "yesterday", Icon: "chart", Color: "t"},
	}
}

// StageProps is the settled state shared by the gallery and the shot
// exporters: the three runs at rest, with the controls upstream's demo shows.
func StageProps(t tokens.Theme) Props {
	return Props{
		Runs:          Runs(),
		OnRunsChange:  func([]Run) {},
		OnRunNow:      func(string) {},
		OnFix:         func(string) {},
		OnCreate:      func(Created) {},
		FrozenSpinner: true,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots. It
// is live: pausing a run, running one now or creating a schedule changes the
// list at once, with no timer left running in a static capture.
func Demo(t tokens.Theme) {
	runs := ui.NewSignalFunc(Runs(), SameRuns)
	edit := func(key string, fn func(*Run)) {
		all := append([]Run(nil), runs.Peek()...)
		for i := range all {
			if all[i].Key == key {
				fn(&all[i])
			}
		}
		runs.Set(all)
	}
	New(t, Props{
		Live: &Live{Runs: runs},
		OnRunsChange: func(next []Run) {
			runs.Set(next)
		},
		OnRunNow: func(key string) {
			edit(key, func(r *Run) {
				r.Result = Passed
				r.Ago = "just now"
				r.Error = ""
				r.Fix = ""
			})
		},
		OnFix: func(key string) {
			edit(key, func(r *Run) {
				r.Fixing = false
				r.Result = Passed
				r.Ago = "just now"
				r.Error = ""
				r.Fix = ""
			})
		},
		OnCreate: func(n Created) {
			all := append(append([]Run(nil), runs.Peek()...), Run{
				Key:      "new" + string(rune('a'+len(runs.Peek()))),
				Name:     n.Task,
				Schedule: n.Schedule,
				Next:     n.Next,
				Result:   Never,
			})
			runs.Set(all)
		},
		FrozenSpinner: true,
	})
}
