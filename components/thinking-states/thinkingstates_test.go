package thinkingstates

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func sameSteps(a, b []string) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func TestThinkingStatesSwitchAndSignals(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	variant := ui.NewSignal(Orbit)
	current := ui.NewSignal(1)
	seconds := ui.NewSignal(3)
	steps := ui.NewSignalFunc(DemoSteps, sameSteps)

	tt := ui.NewTester(func() {
		New(th, Props{
			Variant: Orbit,
			Steps:   DemoSteps,
			Live:    &Live{Variant: variant, Current: current, Seconds: seconds, Steps: steps},
		})
	}, 420, 220)

	if !tt.HasText("Reading 3 files") || !tt.HasText("3s") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}
	if _, ok := tt.Find("Orbit thinking indicator"); !ok {
		t.Fatalf("initial mark missing: %q", tt.Texts())
	}

	variant.Set(Matrix)
	if _, ok := tt.Find("Matrix thinking indicator"); !ok {
		t.Fatalf("variant did not switch: %q", tt.Texts())
	}

	seconds.Set(5)
	current.Set(2)
	if !tt.HasText("Searching the docs") || !tt.HasText("5s") {
		t.Fatalf("signals did not update the line: %q", tt.Texts())
	}

	steps.Set([]string{"Thinking", "Reading 12 files"})
	if !tt.HasText("Reading 12 files") {
		t.Fatalf("steps did not update: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestThinkingStatesThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 420, 220)
			if !tt.HasText("Thinking") || !tt.HasText("1s") {
				t.Errorf("%s %s: %q", style, mode, tt.Texts())
			}
			if _, ok := tt.Find("Matrix thinking indicator"); !ok {
				t.Errorf("%s %s: mark missing", style, mode)
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s %s untracked: %v", style, mode, u)
			}
		}
	}
}

func TestThinkingStatesEachVariant(t *testing.T) {
	th := tokens.Resolve(tokens.Blueprint, tokens.Dark)
	for _, v := range []Variant{Orbit, Morph, Scan, Stream, Matrix, Stack} {
		current, seconds := 2, 4
		tt := ui.NewTester(func() {
			New(th, Props{Variant: v, Steps: DemoSteps, Current: &current, Seconds: &seconds, Frozen: true})
		}, 420, 220)
		if _, ok := tt.Find(variantTitle(v) + " thinking indicator"); !ok {
			t.Errorf("%s mark missing: %q", v, tt.Texts())
		}
		if !tt.HasText("Searching the docs") || !tt.HasText("4s") {
			t.Errorf("%s texts: %q", v, tt.Texts())
		}
		if u := tt.Untracked(); len(u) > 0 {
			t.Errorf("%s untracked: %v", v, u)
		}
	}
}
