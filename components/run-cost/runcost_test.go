package runcost

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestRunCostCapStatusAndAction(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	used := ui.NewSignal(0.0)
	status := ui.NewSignal(Idle)
	capOn := ui.NewSignal(true)
	capChanges := []bool{}
	actions := 0

	tt := ui.NewTester(func() {
		New(th, Props{
			Budget: 2000,
			CapAt:  90,
			OnCapChange: func(on bool) {
				capChanges = append(capChanges, on)
			},
			OnAction: func() { actions++ },
			Live:     &Live{Used: used, Status: status, CapOn: capOn},
			Rows: []Row{
				{Label: "Input tokens", Value: 0},
				{Label: "Output tokens", Value: 0},
				{Label: "Tool calls", Value: 0},
			},
		})
	}, 420, 420)

	for _, want := range []string{"Credits used", "Idle", "0", "2,000", "Pause at 90%", "Start run", "Input tokens"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	if err := tt.Click("Start run"); err != nil {
		t.Fatal(err)
	}
	if actions != 1 {
		t.Fatalf("action called %d times", actions)
	}

	used.Set(1200)
	status.Set(Running)
	for _, want := range []string{"Running", "Stop"} {
		if !tt.HasText(want) {
			t.Errorf("running state missing %q in %q", want, tt.Texts())
		}
	}
	status.Set(Stopped)
	for _, want := range []string{"Stopped", "Resume"} {
		if !tt.HasText(want) {
			t.Errorf("stopped state missing %q in %q", want, tt.Texts())
		}
	}
	status.Set(Paused)
	for _, want := range []string{"Paused at 90%", "Raise cap", "1,200"} {
		if !tt.HasText(want) {
			t.Errorf("paused state missing %q in %q", want, tt.Texts())
		}
	}
	if err := tt.Click("Raise cap"); err != nil {
		t.Fatal(err)
	}
	if actions != 2 {
		t.Fatalf("action called %d times", actions)
	}

	if err := tt.Click("Pause at 90 percent"); err != nil {
		t.Fatal(err)
	}
	if capOn.Peek() {
		t.Errorf("cap still on")
	}
	if len(capChanges) != 1 || capChanges[0] {
		t.Errorf("cap changes = %v", capChanges)
	}

	status.Set(Spent)
	for _, want := range []string{"Budget used", "Start over"} {
		if !tt.HasText(want) {
			t.Errorf("spent state missing %q in %q", want, tt.Texts())
		}
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestRunCostSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 420, 420)
			if !tt.HasText("Credits used") || !tt.HasText("Pause at 90%") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
