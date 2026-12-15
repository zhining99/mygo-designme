package liveanswer

import (
	"reflect"
	"strconv"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

// Upstream demo copy: components/live-answer.md:67-78 and the settled preview.
var demoQuestion = "Where are people dropping off in onboarding?"

var demoAnswers = map[string]string{
	"":                                   "Most people leave at the workspace step [1]. It asks for a team name before anyone has made anything, and five of eight people in interviews paused there [2]. Moving it after the first project, and filling the name from the email domain, should help [3].",
	"Show the drop-off by device":        "On mobile the workspace step loses 41% [1], on desktop 23% [1]. Most of the mobile drop comes from the keyboard covering the Continue button [3].",
	"Draft a fix for the workspace step": "Ask for the team name after the first project, and fill it from the email domain so most people never type it [2]. On mobile, keep Continue above the keyboard [3], then compare the step again after a week [1].",
}

var demoThoughts = []string{
	"Read the funnel for the last 30 days",
	"Matched the drop to the interview notes",
	"Checked step 2 in Onboarding.fig",
}

var demoSources = []AnswerSource{
	{N: 1, Mark: "F", Color: "purple", Title: "Funnel data", Detail: "Amplitude, last 30 days", Tip: "Funnel data, last 30 days"},
	{N: 2, Mark: "N", Color: "blue", Title: "Session notes", Detail: "Notion, 8 interviews", Tip: "Session notes from 8 interviews"},
	{N: 3, Mark: "S", Color: "red", Title: "Onboarding.fig", Detail: "Figma, step 2", Tip: "Onboarding.fig, step 2"},
}

var demoFollowUps = []string{"Show the drop-off by device", "Draft a fix for the workspace step"}

func sameTurns(a, b []AnswerTurn) bool { return reflect.DeepEqual(a, b) }
func sameStrings(a, b []string) bool   { return reflect.DeepEqual(a, b) }

// StageProps is the accepted settled turn used by the gallery and shots.
func StageProps(t tokens.Theme) Props {
	turns := ui.NewSignalFunc([]AnswerTurn{{
		Key: "0", Question: demoQuestion, State: Done,
		Text: demoAnswers[""], Thoughts: demoThoughts, ThoughtFor: 2, Sources: demoSources,
	}}, sameTurns)
	followUps := ui.NewSignalFunc(demoFollowUps, sameStrings)
	return Props{
		Live:    &Live{Turns: turns, FollowUps: followUps},
		Settled: true,
		OnFollowUp: func(q string) {
			next := len(turns.Peek())
			turns.Set(append(turns.Peek(), AnswerTurn{
				Key: strconv.Itoa(next), Question: q, State: Done,
				Text: demoAnswers[q], Thoughts: demoThoughts, ThoughtFor: 2, Sources: demoSources,
			}))
			followUps.Set(nil)
		},
		OnRetry: func(i int) {
			all := append([]AnswerTurn(nil), turns.Peek()...)
			if i < len(all) {
				all[i].State = Answering
				turns.Set(all)
			}
		},
	}
}

// GalleryDemo is the settled upstream preview: a done first turn with three
// sources and two follow-ups. A follow-up adds the matching upstream turn.
func GalleryDemo(t tokens.Theme) {
	New(t, StageProps(t))
}
