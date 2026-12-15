package thinking

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func sameSteps(a, b []Step) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func TestThinkingToggleAndSignals(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	steps := ui.NewSignalFunc([]Step{
		{Key: "1", Label: "Measure the plan cards", State: Running, Result: "Off the 8px grid"},
	}, sameSteps)
	running := ui.NewSignal(true)
	seconds := ui.NewSignal(7)
	open := ui.NewSignal(true)
	changes := 0

	tt := ui.NewTester(func() {
		New(th, Props{
			Title:        "Checking the pricing page",
			Summary:      "3 cards to fix, 2 changes planned",
			Live:         &Live{Running: running, Seconds: seconds, Steps: steps, Open: open},
			OnOpenChange: func(bool) { changes++ },
		})
	}, 500, 500)

	if !tt.HasText("Checking the pricing page") || !tt.HasText("Measure the plan cards") || !tt.HasText("7s") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}
	seconds.Set(9)
	if !tt.HasText("9s") {
		t.Errorf("seconds did not update: %q", tt.Texts())
	}

	if err := tt.Click("Toggle thinking steps"); err != nil {
		t.Fatal(err)
	}
	if open.Peek() || changes != 1 || tt.HasText("Measure the plan cards") {
		t.Fatalf("fold failed: open=%v changes=%d texts=%q", open.Peek(), changes, tt.Texts())
	}

	running.Set(false)
	steps.Set([]Step{{Key: "1", Label: "Measure the plan cards", State: Done, Result: "Off the 8px grid", Time: "4.3s"}})
	open.Set(true)
	if !tt.HasText("3 cards to fix, 2 changes planned") || !tt.HasText("4.3s") {
		t.Fatalf("done state: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestThinkingRetryAndEmpty(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	tt := ui.NewTester(func() {
		New(th, Props{Steps: []Step{{Key: "1", Label: "Read the file", State: Retry, Result: "Figma didn't answer. Trying again in 2s"}}, Running: true})
	}, 500, 400)
	if !tt.HasText("Figma\u00a0") || !tt.HasText("answer.\u00a0") || !tt.HasText("2s") {
		t.Fatalf("retry words missing: %q", tt.Texts())
	}

	empty := ui.NewTester(func() {
		New(th, Props{Title: "Working on it", Running: true})
	}, 500, 400)
	if !empty.HasText("Working on it") {
		t.Fatalf("empty trace: %q", empty.Texts())
	}
}
