package meetingcard

import (
	"github.com/czn574775237/mygo-designme/tokens"
)

// StageProps is the settled upstream demo: ten minutes to the pricing review.
func StageProps(t tokens.Theme) Props {
	_ = t
	return Props{
		Title: "Pricing review", Start: "10:30", End: "11:15",
		From: "10:15", To: "11:30", Now: "10:20",
		People: []Person{
			{"MK", "l", "Maya Kim"}, {"JO", "b", "Jon Ortiz"}, {"AR", "k", "Ari Reyes"},
			{"SL", "r", "Sam Lee"}, {"DK", "b", "Dev Kapoor"}, {"LN", "l", "Lena Novak"},
		},
		Max: 4, Link: "meet.google.com/nax-wqkf-stu",
		NoMotion: true,
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
