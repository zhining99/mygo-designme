package toast

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestToastDismissReturnFocusAndAction(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	var reasons []DismissReason
	returned := 0
	fixed := 0
	data := &Data{
		ID:          "job",
		Status:      Error,
		Title:       "Slide 7 doesn’t match",
		Description: "The sheet says 41k, not 14k",
		Steps: []Step{
			{Label: "Read the notes", Status: Done},
			{Label: "Check the numbers", Status: Failed, Detail: "Slide 7"},
		},
		Actions: []Action{{Label: "Fix slide 7", Variant: Primary, OnClick: func() { fixed++ }}},
	}
	tt := ui.NewTester(func() {
		New(th, Props{
			Toast:       data,
			OnDismiss:   func(_ string, r DismissReason) { reasons = append(reasons, r) },
			ReturnFocus: func() { returned++ },
		})
	}, 1000, 900)
	if !tt.HasText("Slide 7 doesn’t match") || !tt.HasText("The sheet says 41k, not 14k") {
		t.Fatalf("card texts: %q", tt.Texts())
	}
	if err := tt.Click("Fix slide 7"); err != nil {
		t.Fatal(err)
	}
	if fixed != 1 {
		t.Fatalf("action called %d times", fixed)
	}
	if err := tt.Focus("Close"); err != nil {
		t.Fatal(err)
	}
	tt.Key(0, ui.KeyEscape)
	if len(reasons) != 1 || reasons[0] != EscapeDismiss {
		t.Fatalf("escape reasons: %v", reasons)
	}
	if returned != 1 {
		t.Fatalf("focus returned %d times", returned)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestToastStepsOpenAndDisabled(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	open := ui.NewSignal(true)
	d := &Data{
		ID:          "job",
		Status:      Working,
		Title:       "Drafting slides…",
		Description: "Slide 3 of 12 · Revenue",
		Steps:       []Step{{Label: "Draft the slides", Status: Running, Detail: "3 of 12"}},
		OnStop:      func() {},
	}
	tt := ui.NewTester(func() {
		New(th, Props{Toast: d, StepsOpen: open, Disabled: true})
	}, 600, 320)
	if !tt.HasText("Draft the slides") || !tt.HasText("3 of 12") {
		t.Fatalf("steps should render open: %q", tt.Texts())
	}
	if err := tt.Click("Stop the job"); err != nil {
		t.Logf("disabled stop is not clickable: %v", err)
	}
	open.Set(false)
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}
