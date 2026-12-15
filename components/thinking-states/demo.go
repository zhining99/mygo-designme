package thinkingstates

import "github.com/czn574775237/mygo-designme/tokens"

// DemoSteps is the upstream demo list, copy included.
var DemoSteps = []string{
	"Thinking",
	"Reading 3 files",
	"Searching the docs",
	"Comparing 2 options",
	"Drafting the answer",
}

// StageProps is the settled upstream demo state: the Matrix mark, the
// first line and one second on the clock.
func StageProps(t tokens.Theme) Props {
	current, seconds := 0, 1
	return Props{
		Variant:   Matrix,
		Steps:     DemoSteps,
		Current:   &current,
		Seconds:   &seconds,
		Frozen:    true,
		NoShimmer: true,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
