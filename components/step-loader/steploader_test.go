package steploader

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestStepLoaderExpandAndSignals(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	current := ui.NewSignal(1)
	loader := ui.NewSignal(Radar)
	open := ui.NewSignal(false)
	changes := 0

	tt := ui.NewTester(func() {
		New(th, Props{
			Steps:        DemoSteps,
			Current:      1,
			Loader:       Radar,
			OnOpenChange: func(bool) { changes++ },
			Live:         &Live{Current: current, Loader: loader, Open: open},
		})
	}, 480, 360)

	if !tt.HasText("Matching tokens") || !tt.HasText("2/4") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}
	if tt.HasText("Read 4 frames") {
		t.Fatalf("closed list shows rows: %q", tt.Texts())
	}
	if _, ok := tt.Find("Radar loader"); !ok {
		t.Fatalf("initial loader missing: %q", tt.Texts())
	}

	loader.Set(Dots)
	if _, ok := tt.Find("Dots loader"); !ok {
		t.Fatalf("loader did not switch: %q", tt.Texts())
	}

	if err := tt.Click("Toggle step list"); err != nil {
		t.Fatal(err)
	}
	if !open.Peek() || changes != 1 {
		t.Fatalf("open failed: open=%v changes=%d", open.Peek(), changes)
	}
	if !tt.HasText("Read 4 frames") || !tt.HasText("Writing components") {
		t.Fatalf("open list texts: %q", tt.Texts())
	}

	current.Set(4)
	if !tt.HasText("Ready for review") || !tt.HasText("4/4") {
		t.Fatalf("done state: %q", tt.Texts())
	}

	if err := tt.Click("Toggle step list"); err != nil {
		t.Fatal(err)
	}
	if open.Peek() || changes != 2 || tt.HasText("Read 4 frames") {
		t.Fatalf("close failed: open=%v changes=%d texts=%q", open.Peek(), changes, tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestStepLoaderVariants(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	for _, kind := range []Glyph{Radar, Dots, Ring, Bars} {
		tt := ui.NewTester(func() {
			New(th, Props{Steps: DemoSteps, Current: 1, Loader: kind, Frozen: true})
		}, 480, 360)
		if _, ok := tt.Find(glyphTitle(kind) + " loader"); !ok {
			t.Errorf("%s loader missing: %q", kind, tt.Texts())
		}
		if u := tt.Untracked(); len(u) > 0 {
			t.Errorf("%s untracked: %v", kind, u)
		}
	}
}

func TestStepLoaderThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 480, 360)
			if !tt.HasText("Reading Figma frames") || !tt.HasText("1/4") {
				t.Errorf("%s %s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s %s untracked: %v", style, mode, u)
			}
		}
	}
}
