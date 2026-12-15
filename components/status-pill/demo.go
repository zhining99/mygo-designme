package statuspill

import "github.com/czn574775237/mygo-designme/tokens"

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, Props{
		Variant:   Pill,
		State:     Reading,
		Label:     "Reading Figma frames",
		Meta:      "1 of 4",
		NoShimmer: true,
	})
}
