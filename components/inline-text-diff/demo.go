package inlinetextdiff

import "github.com/czn574775237/mygo-designme/tokens"

// Parts is the demo copy with the agent's four edits, as upstream's example.
var Parts = []Part{
	Change(Edit{Key: "pick", From: "Pick", To: "Choose"}),
	Plain(" a plan that "),
	Change(Edit{Key: "team", From: "fits your team", To: "grows with your studio"}),
	Plain(". Every plan "),
	Change(Edit{Key: "includes", From: "includes", To: "comes with"}),
	Plain(" unlimited projects, and "),
	Change(Edit{Key: "cancel", From: "you can cancel at any time", To: "your first month is free", Note: "Not in the pricing brief: there is no free month"}),
	Plain("."),
}

// StageProps is the waiting state shared by the gallery and shots.
func StageProps(t tokens.Theme) Props {
	return Props{Title: "Pricing intro", Parts: Parts, DoneLabel: "Saved to Pricing v4"}
}

// Demo builds upstream inline-text-diff.html's copy before its story decides
// the edits.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
