package inlinetextdiff

import (
	"testing"

	"github.com/czn574775237/mygo-designme/fonts"
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestInlineTextDiffAcceptRejectAndAcceptAll(t *testing.T) {
	// The bundled faces, so the rows wrap the same on every machine: with a
	// system fallback the fourth edit lands past the tester's 520px.
	if err := fonts.Register(); err != nil {
		t.Fatal(err)
	}
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	decisions := ui.NewSignalFunc(map[string]Decision{}, SameDecisions)
	changes := 0
	tt := ui.NewTester(func() {
		New(th, Props{
			Title:             "Pricing intro",
			Parts:             Parts,
			DoneLabel:         "Saved to Pricing v4",
			Live:              &Live{Decisions: decisions},
			OnDecisionsChange: func(map[string]Decision) { changes++ },
		})
	}, 520, 520)

	if !tt.HasText("Pricing intro") || !tt.HasText("4 edits to review") {
		t.Fatalf("initial: %q", tt.Texts())
	}
	if !tt.HasText("Pick") || !tt.HasText("Choose") {
		t.Fatalf("edits should show both words: %q", tt.Texts())
	}

	if err := tt.Click("Edit 1 of 4: Pick, suggested Choose"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Accept") || !tt.HasText("Reject") {
		t.Fatalf("toolbar: %q", tt.Texts())
	}
	if err := tt.Click("Accept"); err != nil {
		t.Fatal(err)
	}
	if got := decisions.Peek()["pick"]; got != Accepted {
		t.Fatalf("pick = %q", got)
	}
	if changes != 1 || !tt.HasText("3 of 4 left") {
		t.Fatalf("changes=%d texts=%q", changes, tt.Texts())
	}
	if !tt.HasText("Choose") || tt.HasExactText("Pick") {
		t.Fatalf("accepted edit should fold into the copy: %q", tt.Texts())
	}

	if err := tt.Click("Edit 4 of 4: you can cancel at any time, suggested your first month is free"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Not in the pricing brief: there is no free month") {
		t.Fatalf("warning note: %q", tt.Texts())
	}
	if err := tt.Click("Reject"); err != nil {
		t.Fatal(err)
	}
	if got := decisions.Peek()["cancel"]; got != Rejected {
		t.Fatalf("cancel = %q", got)
	}
	if !tt.HasText("2 of 4 left") || !tt.HasText("you can cancel at any time") {
		t.Fatalf("rejected edit should keep the old words: %q", tt.Texts())
	}

	if err := tt.Click("Accept all"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("3 accepted, 1 rejected") || !tt.HasText("Saved to Pricing v4") {
		t.Fatalf("done state: %q", tt.Texts())
	}
	if tt.HasText("Accept all") || tt.HasText("Reject all") {
		t.Fatalf("header buttons should be gone: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestInlineTextDiffDefaults(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Dark)
	tt := ui.NewTester(func() {
		New(th, Props{
			Title:            "Pricing intro",
			Parts:            Parts,
			DefaultDecisions: map[string]Decision{"pick": Accepted, "team": Rejected},
			DoneLabel:        "Saved to Pricing v4",
		})
	}, 520, 520)
	if !tt.HasText("2 of 4 left") || !tt.HasText("Accept all") {
		t.Fatalf("defaults: %q", tt.Texts())
	}
	if tt.HasExactText("Pick") || tt.HasExactText("grows with your studio") {
		t.Fatalf("decided words should fold: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestInlineTextDiffSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 520, 520)
			for _, want := range []string{"Pricing intro", "4 edits to review", "Accept all", "Reject all", "Pick", "Choose"} {
				if !tt.HasText(want) {
					t.Errorf("%s/%s missing %q: %q", style, mode, want, tt.Texts())
				}
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
