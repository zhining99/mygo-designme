package planreview

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func planSteps() []Step {
	return []Step{
		{ID: "s0", Text: "Read the pricing frames and the brand tokens"},
		{ID: "s1", Text: "Compare against the three competitor pages"},
		{ID: "s2", Text: "Simplify the plan cards to one CTA each"},
		{ID: "s3", Text: "Move the FAQ below the comparison table"},
		{ID: "s4", Text: "Write a summary of every change"},
	}
}

func TestPlanReviewEditSkipAddAndApprove(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	steps := ui.NewSignalFunc(planSteps(), SameSteps)
	phase := ui.NewSignal(Review)
	changes := 0
	approved := 0

	tt := ui.NewTester(func() {
		New(th, Props{
			Title:         "Plan: redesign the pricing page",
			Live:          &Live{Steps: steps, Phase: phase},
			OnStepsChange: func([]Step) { changes++ },
			OnApprove:     func() { approved++ },
		})
	}, 520, 560)

	for _, want := range []string{"Plan: redesign the pricing page", "About 4 min", "Click a step to edit it", "Approve plan", "Add a step"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	if err := tt.Focus("Step 3"); err != nil {
		t.Fatal(err)
	}
	tt.Type(" (annual price first)")
	tt.Key(0, ui.KeyEnter)
	if changes < 1 {
		t.Fatalf("no OnStepsChange after edit: %d", changes)
	}
	edited := steps.Peek()[2]
	if edited.Text != "Simplify the plan cards to one CTA each (annual price first)" || !edited.Edited {
		t.Fatalf("edited step = %+v", edited)
	}

	if err := tt.Click("Skip step"); err != nil {
		t.Fatal(err)
	}
	if !steps.Peek()[0].Skipped || !tt.HasText("About 3 min") {
		t.Fatalf("skip = %+v status=%q", steps.Peek()[0], tt.Texts())
	}
	if err := tt.Click("Include step"); err != nil {
		t.Fatal(err)
	}
	if steps.Peek()[0].Skipped {
		t.Fatal("include did not restore the step")
	}

	if err := tt.Click("Approve plan"); err != nil {
		t.Fatal(err)
	}
	if approved != 1 {
		t.Fatalf("approve=%d", approved)
	}
	phase.Set(Running)
	if !tt.HasText("Stop") || tt.HasText("Approve plan") {
		t.Fatalf("running footer: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestPlanReviewRunRetryDoneAndSeeChanges(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	steps := ui.NewSignalFunc([]Step{
		{ID: "s0", Text: "Read frames", State: Done, Detail: "6 frames read"},
		{ID: "s1", Text: "Compare pages", State: Retry, Detail: "Rate limited by the browser tool. Retrying in 3s"},
		{ID: "s2", Text: "Simplify cards", State: Run, Detail: "Retrying"},
	}, SameSteps)
	seen := 0

	tt := ui.NewTester(func() {
		New(th, Props{
			Title:        "Plan: redesign the pricing page",
			Live:         &Live{Steps: steps},
			Phase:        DoneP,
			Status:       "Done in 0:08. 4 frames updated",
			OnSeeChanges: func() { seen++ },
		})
	}, 520, 420)
	for _, want := range []string{"6 frames read", "Rate limited", "Retrying", "See changes", "Done in 0:08. 4 frames updated"} {
		if !tt.HasText(want) {
			t.Errorf("missing %q in %q", want, tt.Texts())
		}
	}
	if err := tt.Click("See changes"); err != nil {
		t.Fatal(err)
	}
	if seen != 1 {
		t.Errorf("SeeChanges called %d times", seen)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}
