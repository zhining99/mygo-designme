package planreview

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the accepted review state, shared by the gallery and shots.
func StageProps(t tokens.Theme) Props {
	return Props{
		Title: "Plan: redesign the pricing page",
		Steps: []Step{
			{ID: "s0", Text: "Read the pricing frames and the brand tokens"},
			{ID: "s1", Text: "Compare against the three competitor pages"},
			{ID: "s2", Text: "Simplify the plan cards to one CTA each"},
			{ID: "s3", Text: "Move the FAQ below the comparison table"},
			{ID: "s4", Text: "Write a summary of every change"},
		},
		Phase: Review,
	}
}

// GalleryDemo builds the review phase of upstream plan-review.html's preview
// before the scripted story rewrites a step and approves. Copy is transcribed
// from components/plan-review.md's example (MIT licensed upstream demo code).
func GalleryDemo(t tokens.Theme) {
	New(t, StageProps(t))
}
