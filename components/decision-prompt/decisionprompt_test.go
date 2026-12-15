package decisionprompt

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestDecisionPromptChooseSkipAndComplete(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	started := ui.NewSignal(false)
	var answers []int
	completed := 0

	tt := ui.NewTester(func() {
		New(th, Props{
			Questions:    Questions,
			StartLabel:   "Starting the redesign",
			StartedLabel: "Started the redesign",
			Live:         &Live{Started: started},
			OnAnswersChange: func(a []int) {
				answers = a
			},
			OnComplete: func(a []int) { completed++ },
		})
	}, 520, 460)

	if !tt.HasText("Question 1 of 3") || !tt.HasText("Which frames should the agent redesign?") {
		t.Fatalf("initial: %q", tt.Texts())
	}
	if err := tt.Click("Pricing and checkout"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Continue"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Question 2 of 3") || !tt.HasText("How bold can the changes be?") {
		t.Fatalf("second question: %q", tt.Texts())
	}
	if err := tt.Click("Skip"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Question 3 of 3") || !tt.HasText("Where should the result go?") {
		t.Fatalf("third question: %q", tt.Texts())
	}
	if err := tt.Click("Branch in the repo"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Continue"); err != nil {
		t.Fatal(err)
	}

	if len(answers) != 3 || answers[0] != 1 || answers[1] != Skipped || answers[2] != 1 {
		t.Fatalf("answers = %v", answers)
	}
	if completed != 1 {
		t.Fatalf("complete called %d times", completed)
	}
	for _, want := range []string{"Pricing and checkout", "Scope", "Agent decides", "Output", "Starting the redesign"} {
		if !tt.HasText(want) {
			t.Fatalf("summary missing %q: %q", want, tt.Texts())
		}
	}
	if tt.HasText("Skip") || tt.HasText("Continue") || tt.HasText("Question 3 of 3") {
		t.Fatalf("question UI should be gone: %q", tt.Texts())
	}

	started.Set(true)
	if !tt.HasText("Started the redesign") {
		t.Fatalf("started state: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestDecisionPromptKeyboard(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	answers := ui.NewSignalFunc([]int{}, SameAnswers)
	tt := ui.NewTester(func() {
		New(th, Props{Questions: Questions, StartLabel: "Starting the redesign", Live: &Live{Answers: answers}})
	}, 520, 460)

	if err := tt.Focus("Decision prompt"); err != nil {
		t.Fatal(err)
	}
	tt.Key(0, ui.Key2)
	tt.Key(0, ui.KeyEnter)
	if !tt.HasText("Question 2 of 3") || !tt.HasText("Rework the layout") {
		t.Fatalf("keyboard choose: %q", tt.Texts())
	}
	if got := answers.Peek(); len(got) != 1 || got[0] != 1 {
		t.Fatalf("answers = %v", got)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestDecisionPromptSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 520, 460)
			if !tt.HasText("Question 1 of 3") || !tt.HasText("Pricing only") || !tt.HasText("Continue") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
