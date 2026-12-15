package feedbacksheet

import "github.com/czn574775237/mygo-designme/tokens"

const demoMessage = "I tightened the hero spacing to 24px and swapped the CTA to the accent blue. The card grid now wraps at 720px."

// StageProps is the Solid 2 template's settled demo state: the answer rated
// down, the reasons sheet open, and one reason picked.
func StageProps(t tokens.Theme) Props {
	return Props{
		Message:  demoMessage,
		Rating:   RatingDown,
		Open:     true,
		Selected: []string{"Ignored my tokens"},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
