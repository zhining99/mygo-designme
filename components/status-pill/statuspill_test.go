package statuspill

import (
	"testing"
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestStatusPillLiveStateAndAction(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	state := ui.NewSignal(Reading)
	label := ui.NewSignal("Reading Figma frames")
	meta := ui.NewSignal("1 of 4")
	progress := ui.NewSignal(float32(22))
	disabled := ui.NewSignal(false)
	clicked := 0

	view := func() {
		New(th, Props{
			Variant: Bar,
			File:    &File{Name: "PricingCard.tsx", Type: "tsx"},
			Action:  &Action{Label: "Review", OnClick: func() { clicked++ }},
			Live:    &Live{State: state, Label: label, Meta: meta, Progress: progress, Disabled: disabled},
		})
	}
	tt := ui.NewTester(view, 600, 240)
	if !tt.HasText("Reading Figma frames") || !tt.HasText("1 of 4") || !tt.HasText("PricingCard.tsx") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}

	label.Set("Editing the plan cards")
	meta.Set("2 of 4")
	state.Set(Done)
	if !tt.HasText("Reading Figma frames") || tt.HasText("Editing the plan cards") {
		t.Fatalf("change should fade out the previous snapshot first: %q", tt.Texts())
	}
	tt.Advance(180 * time.Millisecond)
	if !tt.HasText("Editing the plan cards") || !tt.HasText("2 of 4") {
		t.Fatalf("signals did not update the line after the fade: %q", tt.Texts())
	}

	if err := tt.Click("Review"); err != nil {
		t.Fatal(err)
	}
	if clicked != 1 {
		t.Fatalf("action called %d times", clicked)
	}

	disabled.Set(true)
	if err := tt.Click("Review"); err != nil {
		t.Fatal(err)
	}
	if clicked != 1 {
		t.Fatalf("disabled action called %d times", clicked)
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestStatusPillVariants(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	for _, variant := range []Variant{Pill, Bar} {
		tt := ui.NewTester(func() {
			New(th, Props{Variant: variant, State: Waiting, Label: "Waiting for your approval", Meta: "8s"})
		}, 500, 200)
		if !tt.HasText("Waiting for your approval") {
			t.Errorf("%s: %q", variant, tt.Texts())
		}
		if u := tt.Untracked(); len(u) > 0 {
			t.Errorf("%s untracked: %v", variant, u)
		}
	}
}
