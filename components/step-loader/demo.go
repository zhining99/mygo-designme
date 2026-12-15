package steploader

import (
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// DemoSteps is the upstream demo list, copy included.
var DemoSteps = []Step{
	{Label: "Reading Figma frames", Done: "Read 4 frames"},
	{Label: "Matching tokens", Done: "Matched 18 tokens"},
	{Label: "Writing components", Done: "Wrote 3 components"},
	{Label: "Checking contrast", Done: "Contrast passes"},
}

// StageProps is the settled upstream demo state: the first step running,
// with the list closed.
func StageProps(t tokens.Theme) Props {
	return Props{
		Steps:   DemoSteps,
		Current: 0,
		Loader:  Radar,
		Frozen:  true,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
// The 12px reserve below it matches the upstream demo stage, which keeps the
// space of its hidden loader switcher; the line centers six pixels higher.
func Demo(t tokens.Theme) {
	ui.Box().Style(s.Of(s.Margin(0, 0, 12, 0))).Children(func() {
		New(t, StageProps(t))
	})
}
