package form

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestFormValidationAndSubmit(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	vals := ui.NewSignalFunc(map[string]string{}, equalMap)
	var changed map[string]string
	var submitted map[string]string
	p := StageProps(th)
	p.Live = &Live{Values: vals}
	p.OnValuesChange = func(m map[string]string) { changed = m }
	p.OnSubmit = func(m map[string]string) error {
		submitted = m
		return nil
	}
	tt := ui.NewTester(func() { New(th, p) }, 520, 620)

	if !tt.HasText("New project brief") || !tt.HasText("Create brief") || !tt.HasText("Draft with agent") || !tt.HasText("0/40") {
		t.Fatalf("initial form: %q", tt.Texts())
	}

	if err := tt.Click("Create brief"); err != nil {
		t.Fatal(err)
	}
	for _, msg := range []string{"Give it a name", "Add a sentence about the goal", "Pick a type", "A few fields need a look"} {
		if !tt.HasText(msg) {
			t.Fatalf("missing %q in %q", msg, tt.Texts())
		}
	}
	if submitted != nil {
		t.Fatalf("invalid form submitted %v", submitted)
	}

	vals.Set(map[string]string{"name": "Pricing refresh"})
	tt.Frame()
	if tt.HasText("Give it a name") || !tt.HasText("15/40") || changed != nil {
		t.Fatalf("name change: %q changed=%v", tt.Texts(), changed)
	}

	if err := tt.Click("Website"); err != nil {
		t.Fatal(err)
	}
	if !tt.Checked("Website") {
		t.Fatalf("choice did not stick: %q changed=%v", tt.Texts(), changed)
	}

	vals.Set(map[string]string{
		"name": "Pricing refresh",
		"goal": "Lift trial to paid by showing annual plans first and keeping one CTA per card.",
		"type": "web",
		"due":  "Nov 14",
	})
	tt.Frame()
	if err := tt.Click("Create brief"); err != nil {
		t.Fatal(err)
	}
	if submitted["name"] != "Pricing refresh" || submitted["type"] != "web" {
		t.Fatalf("submitted %v", submitted)
	}
	if !tt.HasText("Pricing refresh created") || !tt.HasText("The agent is gathering references now") {
		t.Fatalf("done screen: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestFormAgentDraft(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	vals := ui.NewSignalFunc(map[string]string{}, equalMap)
	drafting := ui.NewSignal(false)
	p := StageProps(th)
	p.Live = &Live{Values: vals, Drafting: drafting}
	p.OnDraft = func() {
		vals.Set(map[string]string{
			"name": "Pricing refresh",
			"goal": "Lift trial to paid by showing annual plans first and keeping one CTA per card.",
			"type": "web",
			"due":  "Nov 14",
		})
	}
	tt := ui.NewTester(func() { New(th, p) }, 520, 620)

	if err := tt.Click("Draft with agent"); err != nil {
		t.Fatal(err)
	}
	if !drafting.Peek() || !tt.HasText("Drafting") {
		t.Fatalf("drafting state: drafting=%v texts=%q", drafting.Peek(), tt.Texts())
	}
	if _, ok := tt.Find("Drafted by the agent"); !ok {
		t.Fatalf("no drafted sparkle: %q", tt.Texts())
	}
	drafting.Set(false)
	tt.Frame()
	if !tt.HasText("Review what the agent drafted") {
		t.Fatalf("drafted message: %q", tt.Texts())
	}
	if !tt.HasText("40/40") && !tt.HasText("15/40") {
		t.Fatalf("counter missing: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestFormSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 520, 620)
			if !tt.HasText("New project brief") || !tt.HasText("Draft with agent") || !tt.HasText("Create brief") {
				t.Errorf("%v/%v: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked: %v", style, mode, u)
			}
		}
	}
}
