package permissiongate

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestPermissionGateToggleAllowAndRevoke(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	value := ui.NewSignalFunc([]string{"read", "edit"}, SameKeys)
	status := ui.NewSignal(Asking)
	var allowed []string
	var duration string

	tt := ui.NewTester(func() {
		New(th, Props{
			Title:   "Allow the agent to edit Figma?",
			Scopes:  []Scope{{Key: "read", Label: "Read frames"}, {Key: "edit", Label: "Edit frames"}, {Key: "publish", Label: "Publish library", Risk: "Risky"}},
			Live:    &Live{Value: value, Status: status},
			OnAllow: func(keys []string, d string) { allowed = keys; duration = d },
		})
	}, 520, 420)

	if !tt.HasText("Allow 2 scopes") || !tt.HasText("Risky") {
		t.Fatalf("initial: %q", tt.Texts())
	}
	if err := tt.Click("Toggle Publish library"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Allow 3 scopes") {
		t.Fatalf("toggle on: %q", tt.Texts())
	}
	if err := tt.Click("Toggle Edit frames"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Allow 2 scopes") {
		t.Fatalf("toggle off: %q", tt.Texts())
	}
	if err := tt.Click("Allow 2 scopes"); err != nil {
		t.Fatal(err)
	}
	if len(allowed) != 2 || allowed[0] != "read" || allowed[1] != "publish" || duration != "This task" {
		t.Fatalf("allow=%v duration=%q", allowed, duration)
	}
	if !tt.HasText("Allowed 2 scopes for this task") || !tt.HasText("Revoke") {
		t.Fatalf("allowed state: %q", tt.Texts())
	}

	if err := tt.Click("Revoke"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Allow 2 scopes") {
		t.Fatalf("revoke did not restore scopes: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestPermissionGateDeclineDurationAndDisabled(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	value := ui.NewSignalFunc([]string{}, SameKeys)
	duration := ui.NewSignal("This task")
	durations := []string{}
	declined, undone := 0, 0

	tt := ui.NewTester(func() {
		New(th, Props{
			Title:            "Also allow Publish library?",
			Scopes:           []Scope{{Key: "publish", Label: "Publish library", Detail: "Updates 4 files", Risk: "Risky"}},
			Live:             &Live{Value: value, Duration: duration},
			OnDurationChange: func(d string) { durations = append(durations, d) },
			OnDecline:        func() { declined++ },
			OnUndo:           func() { undone++ },
			DeclinedTitle:    "The agent will skip the Figma edits",
			DeclinedSummary:  "Nothing allowed in Figma",
		})
	}, 520, 440)

	if !tt.HasText("Pick a scope") {
		t.Errorf("empty tick set: %q", tt.Texts())
	}
	if err := tt.Click("How long"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Until midnight") {
		t.Fatalf("duration menu: %q", tt.Texts())
	}
	if err := tt.Click("How long Today"); err != nil {
		t.Fatal(err)
	}
	if duration.Peek() != "Today" || len(durations) != 1 || durations[0] != "Today" {
		t.Errorf("duration=%q changes=%v", duration.Peek(), durations)
	}

	if err := tt.Click("Not now"); err != nil {
		t.Fatal(err)
	}
	if declined != 1 || !tt.HasText("The agent will skip the Figma edits") || !tt.HasText("Nothing allowed in Figma") {
		t.Fatalf("declined=%d texts=%q", declined, tt.Texts())
	}
	if err := tt.Click("Undo"); err != nil {
		t.Fatal(err)
	}
	if undone != 1 || !tt.HasText("Also allow Publish library?") {
		t.Fatalf("undo=%d texts=%q", undone, tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestPermissionGateFollowUpWorking(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Light)
	work := ui.NewSignal(true)
	tt := ui.NewTester(func() {
		New(th, Props{
			Title:    "Also allow Publish library?",
			Scopes:   []Scope{{Key: "publish", Label: "Publish library", Risk: "Risky", RiskDetail: "Checkout uses this library"}},
			FollowUp: true,
			Working:  true,
			Live:     &Live{Working: work},
			Status:   Allowed,
		})
	}, 520, 360)
	if !tt.HasText("Publish library") || !tt.HasText("Revoke") {
		t.Fatalf("follow-up allowed: %q", tt.Texts())
	}
	work.Set(false)
	tt.Frame()
	if !tt.HasText("Revoke") {
		t.Fatalf("done state: %q", tt.Texts())
	}
}
