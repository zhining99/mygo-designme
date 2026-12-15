package statcards

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestStatCardsPeriod(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	period := ui.NewSignal(1)
	p := StageProps(th)
	p.Live = &Live{Period: period}

	tt := ui.NewTester(func() { New(th, p) }, 800, 220)
	for _, want := range []string{"Workspace", "Agent runs", "Active editors", "1,730", "402h", "$341", "−3%"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	if err := tt.Click("Quarter"); err != nil {
		t.Fatal(err)
	}
	if period.Peek() != 2 {
		t.Fatalf("period = %d", period.Peek())
	}
	if !tt.HasText("4,980") || !tt.HasText("$960") {
		t.Fatalf("quarter values missing: %q", tt.Texts())
	}
	if tt.HasText("1,730") {
		t.Fatalf("old values still shown: %q", tt.Texts())
	}

	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestStatCardsThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 800, 220)
			if !tt.HasText("Workspace") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
