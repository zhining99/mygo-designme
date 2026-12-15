package setlimit

import (
	"math"
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestSetLimitDragTypeAndSwitch(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	capSig := ui.NewSignal(float64(170))
	pauseSig := ui.NewSignal(true)
	lastCap, lastPause := float64(0), true
	tt := ui.NewTester(func() {
		New(th, Props{
			Live:               &Live{Value: capSig, PauseAtCap: pauseSig},
			OnValueChange:      func(v float64) { lastCap = v },
			OnPauseAtCapChange: func(v bool) { lastPause = v },
		})
	}, 420, 560)

	for _, want := range []string{
		"Monthly agent budget", "Resets Nov 1", "Cap",
		"Spent", "$128", "Forecast", "$184",
		"Forecast passes your cap around Oct 27. Runs will pause.",
		"Pause runs at the cap",
	} {
		if !tt.HasText(want) {
			t.Fatalf("missing %q in %q", want, tt.Texts())
		}
	}

	// Dragging the bar snaps the cap to the step and moves the state.
	bar, ok := tt.Find("Budget cap")
	if !ok {
		t.Fatal("no slider")
	}
	tt.Drag(ui.Point{X: bar.X + bar.W*0.2, Y: bar.Y + bar.H/2}, ui.Point{X: bar.X + bar.W*0.8, Y: bar.Y + bar.H/2})
	if capSig.Peek() < 300 {
		t.Fatalf("drag set the cap to %v", capSig.Peek())
	}
	if lastCap != capSig.Peek() {
		t.Fatalf("onValueChange got %v, cap is %v", lastCap, capSig.Peek())
	}
	if !tt.HasText("On track. About $") || tt.HasText("Forecast passes your cap") {
		t.Fatalf("on-track line: %q", tt.Texts())
	}

	// The arrows step the focused slider.
	if err := tt.Focus("Budget cap"); err != nil {
		t.Fatal(err)
	}
	before := capSig.Peek()
	tt.Key(0, ui.KeyRight)
	if math.Abs(capSig.Peek()-before-10) > 0.001 {
		t.Fatalf("arrow moved %v to %v", before, capSig.Peek())
	}

	// With the forecast over the lowered cap, the switch words what runs do.
	capSig.Set(170)
	if !tt.HasText("Forecast passes your cap around Oct 27. Runs will pause.") {
		t.Fatalf("warning did not return: %q", tt.Texts())
	}
	if err := tt.Click("Pause runs at the cap"); err != nil {
		t.Fatal(err)
	}
	if pauseSig.Peek() || lastPause {
		t.Fatalf("switch did not turn off: signal %v, callback %v", pauseSig.Peek(), lastPause)
	}
	if !tt.HasText("Forecast passes your cap around Oct 27. Runs will keep going past it.") {
		t.Fatalf("off warning: %q", tt.Texts())
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestSetLimitThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { Demo(th) }, 420, 560)
			if !tt.HasText("Monthly agent budget") || !tt.HasText("On track. About $16 left at month end.") {
				t.Errorf("%s/%s: %q", style, mode, tt.Texts())
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
