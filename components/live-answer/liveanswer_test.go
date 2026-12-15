package liveanswer

import (
	"reflect"
	"strings"
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func doneTurn() AnswerTurn {
	return AnswerTurn{
		Key: "0", Question: demoQuestion, State: Done,
		Text: demoAnswers[""], Thoughts: demoThoughts, ThoughtFor: 2, Sources: demoSources,
	}
}
func hasPhrase(tt *ui.Tester, phrase string) bool {
	return strings.Contains(strings.Join(tt.Texts(), " "), phrase)
}

func TestLiveAnswerInteractions(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	turns := ui.NewSignalFunc([]AnswerTurn{doneTurn()}, sameTurns)
	followUps := ui.NewSignalFunc(demoFollowUps, sameStrings)
	var rated AnswerRating
	var picked string
	var followed string
	view := func() {
		New(th, Props{
			Live:          &Live{Turns: turns, FollowUps: followUps},
			OnRate:        func(_ int, r AnswerRating) { rated = r },
			OnSourceClick: func(s AnswerSource) { picked = s.Title },
			OnFollowUp:    func(q string) { followed = q },
		})
	}
	tt := ui.NewTester(view, 560, 900)
	if !hasPhrase(tt, "Most people leave at the workspace step") || !tt.HasText("3 sources") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}
	if !tt.HasText("Where are people dropping off in onboarding?") || !tt.HasText("Show the drop-off by device") {
		t.Fatalf("question or follow-up missing: %q", tt.Texts())
	}

	if err := tt.Click("Sources"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Funnel data") || !tt.HasText("Notion, 8 interviews") {
		t.Fatalf("source list did not open: %q", tt.Texts())
	}
	if err := tt.Click("Funnel data"); err != nil {
		t.Fatal(err)
	}
	if picked != "Funnel data" {
		t.Errorf("source click = %q", picked)
	}
	if err := tt.Click("Good answer"); err != nil {
		t.Fatal(err)
	}
	if rated != RatingGood {
		t.Errorf("rating = %q, want good", rated)
	}
	if err := tt.Click("Show the drop-off by device"); err != nil {
		t.Fatal(err)
	}
	if followed != "Show the drop-off by device" {
		t.Errorf("follow-up = %q", followed)
	}
	if _, ok := tt.AccessNamed("Copy"); !ok {
		t.Error("Copy button has no accessible name")
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestLiveAnswerStatesAndSignals(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	for _, state := range []AnswerState{Waiting, Thinking, Answering, Done} {
		tt := ui.NewTester(func() {
			New(th, Props{Settled: true, Turns: []AnswerTurn{{
				Key: "x", State: state, Text: "Most people leave [1]", Sources: demoSources,
			}}})
		}, 440, 500)
		switch state {
		case Thinking:
			if !tt.HasText("Thinking") {
				t.Errorf("thinking: %q", tt.Texts())
			}
		case Done:
			if !tt.HasText("3 sources") {
				t.Errorf("done: %q", tt.Texts())
			}
		}
		if u := tt.Untracked(); len(u) > 0 {
			t.Errorf("%s untracked: %v", state, u)
		}
		tt.Close()
	}

	turns := ui.NewSignalFunc([]AnswerTurn{doneTurn()}, sameTurns)
	tt := ui.NewTester(func() { New(th, Props{Live: &Live{Turns: turns}}) }, 440, 600)
	next := append([]AnswerTurn(nil), turns.Peek()...)
	next[0].Text = "On mobile the workspace step loses 41% [1]"
	turns.Set(next)
	if !hasPhrase(tt, "On mobile the workspace step loses 41%") {
		t.Fatalf("turn signal did not update: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked: %v", u)
	}
	tt.Close()
}

func TestPlainStripsCitations(t *testing.T) {
	got := plain("One [1] and two [2].\n\nThree [3].")
	want := "One and two.\n\nThree."
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("plain = %q, want %q", got, want)
	}
}
