package linechart

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestLineChartRangePickerAndToggles(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	src := ui.NewSignal("web")
	rng := ui.NewSignal("day")
	vis := ui.NewSignalFunc([]Line{Main, Projected, Compare}, sameLines)
	point := ui.NewSignal(-1)
	p := StageProps(th)
	p.Live = &Live{Source: src, Range: rng, Visible: vis, Point: point}

	tt := ui.NewTester(func() { New(th, p) }, 700, 460)
	for _, want := range []string{"Active editors", "Website", "Today", "Yesterday", "Projected", "Now"} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	// The readout names the point the plot last read.
	point.Set(9)
	if !tt.HasText("9am") {
		t.Fatalf("readout missing its point: %q", tt.Texts())
	}
	point.Set(-1)

	if err := tt.Click("Week"); err != nil {
		t.Fatal(err)
	}
	if rng.Peek() != "week" {
		t.Fatalf("range = %q", rng.Peek())
	}
	if !tt.HasText("This week") || !tt.HasText("Last week") {
		t.Fatalf("week copy missing: %q", tt.Texts())
	}

	if err := tt.Click("Projected"); err != nil {
		t.Fatal(err)
	}
	for _, l := range vis.Peek() {
		if l == Projected {
			t.Fatalf("projection still shown: %v", vis.Peek())
		}
	}

	if err := tt.Click("Project: Website"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Mobile app"); err != nil {
		t.Fatal(err)
	}
	if src.Peek() != "app" {
		t.Fatalf("source = %q", src.Peek())
	}
	if !tt.HasText("Mobile app") {
		t.Fatalf("picker did not update: %q", tt.Texts())
	}

	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestLineChartThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 700, 460)
			if !tt.HasText("Active editors") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
