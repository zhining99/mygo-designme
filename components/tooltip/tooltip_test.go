package tooltip

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestTooltipHoverTipAndPersonCard(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	clicked := 0
	tip := ui.NewSignal("")
	card := ui.NewSignal("")
	groups := DefaultGroups()
	groups[0][2].OnClick = func() { clicked++ }

	tt := ui.NewTester(func() {
		New(th, Props{
			Groups: groups,
			People: DefaultPeople(),
			Live:   &Live{OpenTip: tip, OpenCard: card},
		})
	}, 640, 360)

	if err := tt.Hover("Ask agent"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Ask the agent") || !tt.HasText("⌘J") {
		t.Fatalf("hover tip missing: %q", tt.Texts())
	}
	if err := tt.Hover("Undo"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Undo") || tt.HasText("Ask the agent") {
		t.Fatalf("tip should follow the pointer: %q", tt.Texts())
	}
	if err := tt.Hover("Share"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Share with your team") {
		t.Fatalf("share tip: %q", tt.Texts())
	}

	if err := tt.Click("Ask agent"); err != nil {
		t.Fatal(err)
	}
	if clicked != 1 {
		t.Fatalf("tool clicked %d times", clicked)
	}

	if err := tt.Hover("Design agent"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Working for Maya") || !tt.HasText("Auditing contrast, 2 of 6 checks") {
		t.Fatalf("agent card: %q", tt.Texts())
	}
	if err := tt.Hover("Maya Kim"); err != nil {
		t.Fatal(err)
	}
	if !tt.HasText("Design lead") || !tt.HasText("Editing Pricing, frame 2") {
		t.Fatalf("person card: %q", tt.Texts())
	}

	tip.Set("ask")
	if !tt.HasText("Ask the agent") {
		t.Fatalf("openTip did not show: %q", tt.Texts())
	}
	tip.Set("")
	card.Set("da")
	if !tt.HasText("Design agent") {
		t.Fatalf("openCard did not show: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestTooltipSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() {
				New(th, Props{Groups: DefaultGroups(), People: DefaultPeople(), OpenCard: "da"})
			}, 640, 400)
			if !tt.HasText("Design agent") || !tt.HasText("Auditing contrast, 2 of 6 checks") {
				t.Errorf("%v/%v: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%v/%v untracked: %v", style, mode, u)
			}
		}
	}
}
