package datepicker

import (
	"github.com/czn574775237/mygo-designme/tokens"
)

// StageProps is the settled upstream demo: the field is empty and the
// calendar is open on today's month, with no day picked.
func StageProps(t tokens.Theme) Props {
	_ = t
	return Props{
		DefaultOpen:      true,
		Placeholder:      "Pick a launch date",
		QueryPlaceholder: defaultQueryPlaceholder,
		NoMotion:         true,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
