package reasoningtrail

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestReasoningTrailViews(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	view := ui.NewSignal(ViewPlan)
	open := ui.NewSignal(true)
	mk := func() {
		New(th, Props{
			Seconds: 6, Plan: demoPlan, Notes: demoNotes,
			Sources: demoSources, Edits: demoEdits, Settled: true,
			Live: &Live{View: view, Open: open},
		})
	}
	tt := ui.NewTester(mk, 520, 900)
	if !tt.HasText("Open the onboarding file") || !tt.HasText("12 components") {
		t.Fatalf("plan view: %q", tt.Texts())
	}

	view.Set(ViewNotes)
	if !tt.HasText("The hero card uses 20px padding") {
		t.Fatalf("notes view: %q", tt.Texts())
	}
	view.Set(ViewSources)
	if !tt.HasText("Onboarding.fig") || !tt.HasText("tokens.ts") {
		t.Fatalf("sources view: %q", tt.Texts())
	}
	view.Set(ViewEdits)
	if !tt.HasText("padding: 20px;") || !tt.HasText("color: var(--text-dim);") {
		t.Fatalf("edits view: %q", tt.Texts())
	}

	open.Set(false)
	if tt.HasText("padding: 20px;") {
		t.Errorf("closed trail still shows its body: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
	tt.Close()
}

func TestReasoningTrailHeaderAndStudioFoot(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Light)
	open := ui.NewSignal(true)
	tt := ui.NewTester(func() {
		New(th, Props{
			Running: false, Seconds: 6, Plan: demoPlan, Notes: demoNotes,
			Sources: demoSources, Edits: demoEdits, Settled: true,
			Live: &Live{Open: open},
		})
	}, 440, 900)
	if !tt.HasText("Reasoned for 6s") {
		t.Fatalf("header: %q", tt.Texts())
	}
	if !tt.HasText("All 4 steps done") || !tt.HasText("4 sources · 2 edits") {
		t.Fatalf("studio foot: %q", tt.Texts())
	}
	if _, ok := tt.AccessNamed("Toggle reasoning trail"); !ok {
		t.Error("header has no accessible name")
	}
	if err := tt.Click("Toggle reasoning trail"); err != nil {
		t.Fatal(err)
	}
	if tt.HasText("All 4 steps done") {
		t.Errorf("header click did not fold: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked: %v", u)
	}
	tt.Close()
}

func TestReasoningTrailRunning(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Dark)
	tt := ui.NewTester(func() {
		New(th, Props{
			Running: true, Seconds: 2,
			Plan: []PlanStep{
				{Label: "Open the onboarding file", Detail: "4 frames", State: StepDone},
				{Label: "Compare it with the design system", State: StepNow},
				{Label: "Draft fixes for review", State: StepNext},
			},
			Settled: true,
		})
	}, 440, 600)
	if !tt.HasText("Reasoning") || !tt.HasText("Working") || !tt.HasText("Next") {
		t.Fatalf("running trail: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked: %v", u)
	}
	tt.Close()
}
